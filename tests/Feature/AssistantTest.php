<?php

namespace Tests\Feature;

use App\Enums\PlanStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use App\Services\Assistant\Assistant;
use App\Services\Assistant\ChatModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * REM Помошник. The language model is faked: each test scripts what it "asks for", and the assertions check
 * what the server's tools return and do. No request leaves the machine.
 */
class AssistantTest extends TestCase
{
    use RefreshDatabase;

    private User $investor;

    private Category $construction;

    private Category $renovation;

    private FakeChatModel $model;

    protected function setUp(): void
    {
        parent::setUp();
        $this->investor = User::factory()->create(['capital' => 100_000]);
        $this->construction = Category::factory()->create(['historical_return' => 30]);
        $this->renovation = Category::factory()->create(['historical_return' => 20]);
        $this->model = new FakeChatModel;
        $this->app->instance(ChatModel::class, $this->model);
    }

    private function ask(string $message = 'Hi', ?string $page = 'dashboard')
    {
        return $this->actingAs($this->investor)->postJson('/portal/assistant', ['message' => $message, 'current_page' => $page]);
    }

    /** The JSON the fake model received for the tool call it made in step $step. */
    private function toolResult(int $step = 1): array
    {
        $messages = $this->model->requests[$step]['messages'];

        return json_decode(end($messages)['content'][0]['content'], true);
    }

    public function test_a_plain_answer_is_returned_and_kept_in_the_session(): void
    {
        $this->model->script = [['text' => 'Hello.']];

        $this->ask('Hi there')->assertOk()->assertJson(['reply' => 'Hello.', 'actions' => []]);

        $this->assertSame([
            ['role' => 'user', 'content' => 'Hi there'],
            ['role' => 'assistant', 'content' => 'Hello.'],
        ], session(Assistant::SESSION_KEY));

        $this->actingAs($this->investor)->getJson('/portal/assistant')
            ->assertJson(['messages' => [['role' => 'user', 'text' => 'Hi there'], ['role' => 'assistant', 'text' => 'Hello.']]]);
    }

    public function test_the_system_prompt_carries_the_investor_context_after_the_cached_instructions(): void
    {
        $this->model->script = [['text' => 'Ok.']];

        $this->ask('Hi', 'project:7')->assertOk();

        $system = $this->model->requests[0]['system'];
        $this->assertSame(Assistant::instructions(), $system[0]['text']);
        $this->assertSame(['type' => 'ephemeral'], $system[0]['cacheControl']);
        $this->assertStringContainsString('Investor name: '.$this->investor->name, $system[1]['text']);
        $this->assertStringContainsString('Capital set by REM: 100000 €', $system[1]['text']);
        $this->assertStringContainsString('Current page: project:7', $system[1]['text']);
        $this->assertStringNotContainsString('{{', $system[0]['text']);
    }

    public function test_get_my_plan_returns_only_the_signed_in_investors_plan(): void
    {
        InvestmentPlan::factory()->for($this->investor)
            ->withAllocations([$this->construction->id => 60, $this->renovation->id => 40])
            ->create(['capital' => 100_000, 'status' => PlanStatus::Submitted]);
        $other = User::factory()->create(['capital' => 999_000]);
        InvestmentPlan::factory()->for($other)->withAllocations([$this->renovation->id => 100])->create(['capital' => 999_000]);

        $this->model->script = [['tool' => 'get_my_plan', 'input' => []], ['text' => 'Done.']];
        $this->ask()->assertOk();

        $plan = $this->toolResult();
        $this->assertSame(100_000, $plan['capital']);
        $this->assertSame('submitted', $plan['status']);
        $this->assertSame([60_000, 40_000], array_column($plan['allocations'], 'amount'));
        $this->assertSame(26.0, $plan['weighted_return']); // (60×30 + 40×20) / 100
        $this->assertStringNotContainsString('999', json_encode($plan));
    }

    public function test_simulate_plan_uses_the_plan_rules_and_saves_nothing(): void
    {
        $this->model->script = [
            ['tool' => 'simulate_plan', 'input' => ['allocations' => [
                ['category_id' => $this->construction->id, 'percent' => 70],
                ['category_id' => $this->renovation->id, 'percent' => 40],
            ]]],
            ['text' => 'Over by 10%.'],
        ];
        $this->ask()->assertOk();

        $result = $this->toolResult();
        $this->assertSame(110, $result['total_percent']);
        $this->assertSame([__('plan.sum_must_be_100', ['sum' => 110])], $result['validation_errors']);
        $this->assertNull($this->investor->investmentPlan()->first());
    }

    public function test_prepare_plan_draft_returns_a_draft_action_logs_it_and_never_sends_the_plan(): void
    {
        $this->model->script = [
            ['tool' => 'prepare_plan_draft', 'input' => ['allocations' => [
                ['category_id' => $this->construction->id, 'percent' => 50],
                ['category_id' => $this->renovation->id, 'percent' => 50],
            ]]],
            ['text' => 'Filled in for you to review.'],
        ];

        $this->ask()->assertOk()->assertJsonPath('actions.0.type', 'draft')
            ->assertJsonPath('actions.0.allocations.0', ['category_id' => $this->construction->id, 'percent' => 50]);

        $this->assertSame([], $this->toolResult()['validation_errors']);
        $this->assertNull($this->investor->investmentPlan()->first());
        $this->assertTrue(AuditLog::where('action', 'assistant.draft_prepared')->where('user_id', $this->investor->id)->exists());
        $this->assertFalse(AuditLog::where('action', 'plan.submitted')->exists());
    }

    public function test_locked_money_is_reported_in_a_what_if(): void
    {
        $project = Project::factory()->for($this->construction)->create(['funds_in_use' => true]);
        $plan = InvestmentPlan::factory()->for($this->investor)
            ->withAllocations([$this->construction->id => 60, $this->renovation->id => 40])
            ->create(['capital' => 100_000, 'status' => PlanStatus::Submitted]);
        $plan->projects()->create(['project_id' => $project->id, 'amount' => 15_000]);

        $this->model->script = [
            ['tool' => 'simulate_plan', 'input' => ['allocations' => [['category_id' => $this->renovation->id, 'percent' => 100]]]],
            ['text' => 'That is not possible.'],
        ];
        $this->ask()->assertOk();

        $errors = $this->toolResult()['validation_errors'];
        $this->assertContains(__('plan.locked_amount', ['project' => $project->name, 'amount' => '15.000 €']), $errors);
    }

    public function test_open_page_gives_a_link_and_unknown_tools_return_an_error(): void
    {
        $project = Project::factory()->for($this->construction)->create();
        $this->model->script = [
            ['tool' => 'open_page', 'input' => ['page' => 'projects', 'project_id' => $project->id]],
            ['tool' => 'send_plan', 'input' => []],
            ['text' => 'Here.'],
        ];

        $this->ask()->assertOk()->assertJsonPath('actions.0', [
            'type' => 'link', 'page' => 'projects', 'href' => "/portal/projects/{$project->id}", 'project_id' => $project->id,
        ]);
        $this->assertSame(['error' => 'Unknown tool send_plan.'], $this->toolResult(2));
    }

    public function test_a_refusal_shows_a_calm_message(): void
    {
        $this->model->script = [['refusal' => true]];

        $this->ask()->assertOk()->assertJson(['reply' => __('assistant.refusal')]);
    }

    public function test_the_tool_loop_stops_after_a_fixed_number_of_steps(): void
    {
        $this->model->script = array_fill(0, 20, ['tool' => 'list_categories', 'input' => []]);

        $this->ask()->assertOk()->assertJson(['reply' => __('assistant.no_answer')]);
        $this->assertCount(8, $this->model->requests);
    }

    public function test_messages_are_validated(): void
    {
        $this->actingAs($this->investor)->postJson('/portal/assistant', ['message' => str_repeat('a', 1001)])->assertUnprocessable();
        $this->actingAs($this->investor)->postJson('/portal/assistant', ['message' => 'Hi', 'current_page' => 'admin'])->assertUnprocessable();
        $this->assertSame([], $this->model->requests);
    }

    public function test_new_conversation_forgets_the_history(): void
    {
        $this->model->script = [['text' => 'Hello.']];
        $this->ask()->assertOk();

        $this->actingAs($this->investor)->deleteJson('/portal/assistant')->assertOk();
        $this->assertNull(session(Assistant::SESSION_KEY));
    }

    public function test_guests_and_admins_cannot_use_the_assistant(): void
    {
        $this->postJson('/portal/assistant', ['message' => 'Hi'])->assertUnauthorized();

        $admin = User::factory()->create(['role' => Role::Admin]);
        $this->actingAs($admin)->postJson('/portal/assistant', ['message' => 'Hi'])->assertForbidden();
        $this->assertSame([], $this->model->requests);
    }
}

/** Plays back a script: one entry per model request. */
class FakeChatModel implements ChatModel
{
    /** @var list<array<string, mixed>> */
    public array $script = [];

    /** @var list<array{system: array, tools: array, messages: array}> */
    public array $requests = [];

    public function respond(array $system, array $tools, array $messages): array
    {
        $this->requests[] = compact('system', 'tools', 'messages');
        $step = array_shift($this->script) ?? ['text' => ''];

        if (! empty($step['refusal'])) {
            return ['stop_reason' => 'refusal', 'content' => [], 'text' => '', 'tool_uses' => []];
        }

        if (isset($step['tool'])) {
            $id = 'toolu_'.count($this->requests);

            return [
                'stop_reason' => 'tool_use',
                'content' => [['type' => 'tool_use', 'id' => $id, 'name' => $step['tool'], 'input' => $step['input']]],
                'text' => '',
                'tool_uses' => [['id' => $id, 'name' => $step['tool'], 'input' => $step['input']]],
            ];
        }

        return ['stop_reason' => 'end_turn', 'content' => [['type' => 'text', 'text' => $step['text']]], 'text' => $step['text'], 'tool_uses' => []];
    }
}
