<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Assistant\AssistantTools;
use App\Services\Assistant\GeminiChatModel;
use App\Services\Assistant\ModelUnavailable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** The Gemini client: request shape, function calls, refusals and errors. Google's API is faked. */
class GeminiChatModelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.assistant.provider' => 'gemini', 'services.gemini.key' => 'test-key', 'services.gemini.model' => 'gemini-test']);
    }

    private function respond(array $messages = [['role' => 'user', 'content' => 'Hi']]): array
    {
        return (new GeminiChatModel)->respond('INSTRUCTIONS', 'CONTEXT', AssistantTools::definitions(), $messages);
    }

    public function test_the_request_carries_the_key_instructions_tools_and_tool_results(): void
    {
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['role' => 'model', 'parts' => [['text' => 'Hello.']]], 'finishReason' => 'STOP']]])]);

        $result = $this->respond([
            ['role' => 'user', 'content' => 'How is my plan?'],
            ['role' => 'assistant', 'raw' => [['functionCall' => ['name' => 'get_my_plan', 'args' => []], 'thoughtSignature' => 'sig']]],
            ['role' => 'tool', 'results' => [['id' => 'local_0', 'name' => 'get_my_plan', 'result' => ['capital' => 100000]]]],
        ]);

        $this->assertSame(['stop_reason' => 'end_turn', 'raw' => [['text' => 'Hello.']], 'text' => 'Hello.', 'tool_uses' => []], $result);

        Http::assertSent(function (Request $request) {
            $body = $request->data();
            $declarations = collect($body['tools'][0]['functionDeclarations'])->keyBy('name');

            return str_contains($request->url(), '/models/gemini-test:generateContent')
                && $request->hasHeader('x-goog-api-key', 'test-key')
                && $body['systemInstruction']['parts'] === [['text' => 'INSTRUCTIONS'], ['text' => 'CONTEXT']]
                && ! isset($declarations['get_my_plan']['parameters'])
                && isset($declarations['simulate_plan']['parameters'])
                && $body['contents'][1] === ['role' => 'model', 'parts' => [['functionCall' => ['name' => 'get_my_plan', 'args' => []], 'thoughtSignature' => 'sig']]]
                && $body['contents'][2] === ['role' => 'user', 'parts' => [['functionResponse' => ['name' => 'get_my_plan', 'response' => ['capital' => 100000]]]]];
        });
    }

    public function test_function_calls_are_returned_as_tool_uses(): void
    {
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['parts' => [
            ['functionCall' => ['name' => 'list_projects', 'args' => ['status' => 'active']]],
        ]], 'finishReason' => 'STOP']]])]);

        $result = $this->respond();

        $this->assertSame('tool_use', $result['stop_reason']);
        $this->assertSame([['id' => 'local_0', 'name' => 'list_projects', 'input' => ['status' => 'active']]], $result['tool_uses']);
    }

    public function test_blocked_answers_are_refusals(): void
    {
        Http::fake(['*' => Http::sequence()
            ->push(['candidates' => [['finishReason' => 'SAFETY']]])
            ->push(['promptFeedback' => ['blockReason' => 'SAFETY']])]);

        $this->assertSame('refusal', $this->respond()['stop_reason']);
        $this->assertSame('refusal', $this->respond()['stop_reason']);
    }

    public function test_api_errors_become_model_unavailable_and_a_503_for_the_investor(): void
    {
        Http::fake(['*' => Http::response(['error' => ['code' => 400, 'status' => 'INVALID_ARGUMENT', 'message' => 'API key not valid.']], 400)]);

        try {
            $this->respond();
            $this->fail('Expected ModelUnavailable.');
        } catch (ModelUnavailable $e) {
            $this->assertStringContainsString('API key not valid.', $e->getMessage());
        }

        $investor = User::factory()->create(['capital' => 100_000]);
        $this->actingAs($investor)->postJson('/portal/assistant', ['message' => 'Hi'])
            ->assertStatus(503)
            ->assertJson(['message' => __('assistant.unavailable')])
            ->assertJsonMissing(['API key not valid.']);
    }

    public function test_a_missing_key_is_reported_without_calling_google(): void
    {
        Http::fake();
        config(['services.gemini.key' => null]);

        $this->expectException(ModelUnavailable::class);
        try {
            $this->respond();
        } finally {
            Http::assertNothingSent();
        }
    }
}
