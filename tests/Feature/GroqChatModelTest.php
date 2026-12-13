<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Assistant\AssistantTools;
use App\Services\Assistant\ChatModel;
use App\Services\Assistant\GroqChatModel;
use App\Services\Assistant\ModelUnavailable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;
use Tests\TestCase;

/** The Groq client: request shape, tool calls, retries, refusals and errors. Groq's API is faked. */
class GroqChatModelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.assistant.provider' => 'groq', 'services.groq.key' => 'test-key', 'services.groq.model' => 'groq-test']);
    }

    private function respond(array $messages = [['role' => 'user', 'content' => 'Hi']]): array
    {
        return (new GroqChatModel)->respond('INSTRUCTIONS', 'CONTEXT', AssistantTools::definitions(), $messages);
    }

    private static function reply(array $message, string $finish = 'stop'): array
    {
        return ['choices' => [['index' => 0, 'message' => ['role' => 'assistant', ...$message], 'finish_reason' => $finish]]];
    }

    public function test_groq_is_the_default_provider(): void
    {
        $this->assertInstanceOf(GroqChatModel::class, app(ChatModel::class));
    }

    public function test_the_request_carries_the_key_instructions_tools_and_tool_results(): void
    {
        Http::fake(['*' => Http::response(self::reply(['content' => 'Hello.']))]);

        $call = ['id' => 'call_1', 'type' => 'function', 'function' => ['name' => 'get_my_plan', 'arguments' => '{}']];
        $result = $this->respond([
            ['role' => 'user', 'content' => 'How is my plan?'],
            ['role' => 'assistant', 'raw' => ['role' => 'assistant', 'content' => '', 'tool_calls' => [$call]]],
            ['role' => 'tool', 'results' => [['id' => 'call_1', 'name' => 'get_my_plan', 'result' => ['capital' => 100000]]]],
        ]);

        $this->assertSame('end_turn', $result['stop_reason']);
        $this->assertSame('Hello.', $result['text']);

        Http::assertSent(function (Request $request) use ($call) {
            $body = $request->data();
            $tools = collect($body['tools'])->keyBy('function.name');

            return $request->url() === 'https://api.groq.com/openai/v1/chat/completions'
                && $request->hasHeader('Authorization', 'Bearer test-key')
                && $body['model'] === 'groq-test'
                && $body['messages'][0] === ['role' => 'system', 'content' => "INSTRUCTIONS\n\nCONTEXT"]
                && $body['messages'][2]['tool_calls'] === [$call]
                && $body['messages'][3] === ['role' => 'tool', 'tool_call_id' => 'call_1', 'content' => '{"capital":100000}']
                && $tools['get_my_plan']['function']['parameters']['type'] === 'object'
                && isset($tools['simulate_plan']['function']['parameters']['properties']['allocations']);
        });
    }

    public function test_tool_calls_are_returned_as_tool_uses_and_raw_keeps_only_input_fields(): void
    {
        Http::fake(['*' => Http::response(self::reply([
            'content' => null,
            'reasoning' => 'internal',
            'tool_calls' => [['id' => 'call_9', 'type' => 'function', 'function' => ['name' => 'list_projects', 'arguments' => '{"status":"active"}']]],
        ], 'tool_calls'))]);

        $result = $this->respond();

        $this->assertSame('tool_use', $result['stop_reason']);
        $this->assertSame([['id' => 'call_9', 'name' => 'list_projects', 'input' => ['status' => 'active']]], $result['tool_uses']);
        $this->assertSame(['role', 'tool_calls', 'content'], array_keys($result['raw']));
    }

    public function test_a_failed_tool_call_is_asked_again(): void
    {
        Http::fake(['*' => Http::sequence()
            ->push(['error' => ['message' => 'Failed to call a function.', 'type' => 'invalid_request_error', 'code' => 'tool_use_failed']], 400)
            ->push(self::reply(['content' => 'Second try.']))]);

        $this->assertSame('Second try.', $this->respond()['text']);
        Http::assertSentCount(2);
    }

    public function test_a_rate_limit_waits_for_the_reset_and_tries_again(): void
    {
        Sleep::fake();
        Http::fake(['*' => Http::sequence()
            ->push(['error' => ['message' => 'Rate limit reached', 'code' => 'rate_limit_exceeded']], 429, ['retry-after' => '12'])
            ->push(self::reply(['content' => 'After the wait.']))]);

        $this->assertSame('After the wait.', $this->respond()['text']);
        Http::assertSentCount(2);
        Sleep::assertSlept(fn ($duration) => $duration->totalMilliseconds >= 12000 && $duration->totalMilliseconds < 13000);
    }

    public function test_gpt_oss_models_are_asked_for_brief_reasoning(): void
    {
        config(['services.groq.model' => 'openai/gpt-oss-120b', 'services.groq.reasoning_effort' => 'low']);
        Http::fake(['*' => Http::response(self::reply(['content' => 'Ok.']))]);

        $this->respond();

        Http::assertSent(fn (Request $request) => $request->data()['reasoning_effort'] === 'low');
    }

    public function test_filtered_answers_are_refusals(): void
    {
        Http::fake(['*' => Http::response(self::reply(['content' => ''], 'content_filter'))]);

        $this->assertSame('refusal', $this->respond()['stop_reason']);
    }

    public function test_api_errors_become_a_503_for_the_investor(): void
    {
        Http::fake(['*' => Http::response(['error' => ['message' => 'Invalid API Key', 'type' => 'invalid_request_error', 'code' => 'invalid_api_key']], 401)]);

        try {
            $this->respond();
            $this->fail('Expected ModelUnavailable.');
        } catch (ModelUnavailable $e) {
            $this->assertStringContainsString('Invalid API Key', $e->getMessage());
        }

        $investor = User::factory()->create(['capital' => 100_000]);
        $this->actingAs($investor)->postJson('/portal/assistant', ['message' => 'Hi'])
            ->assertStatus(503)
            ->assertJson(['message' => __('assistant.unavailable')]);
    }

    public function test_a_missing_key_is_reported_without_calling_groq(): void
    {
        Http::fake();
        config(['services.groq.key' => null]);

        $this->expectException(ModelUnavailable::class);
        try {
            $this->respond();
        } finally {
            Http::assertNothingSent();
        }
    }
}
