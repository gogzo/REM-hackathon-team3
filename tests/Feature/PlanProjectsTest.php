<?php

namespace Tests\Feature;

use App\Enums\PlanStatus;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Step two of the plan: amounts per project, and money REM already uses cannot be moved. */
class PlanProjectsTest extends TestCase
{
    use RefreshDatabase;

    private User $investor;

    private Category $construction;

    private Category $renovation;

    protected function setUp(): void
    {
        parent::setUp();
        $this->investor = User::factory()->create(['capital' => 100_000]);
        $this->construction = Category::factory()->create();
        $this->renovation = Category::factory()->create();
    }

    /** 60% construction (60.000 €), 40% renovation (40.000 €), plus the given project amounts. */
    private function save(array $projects, ?array $split = null)
    {
        $split ??= [$this->construction->id => 60, $this->renovation->id => 40];

        return $this->actingAs($this->investor)->putJson('/portal/plan', [
            'allocations' => collect($split)->map(fn ($percent, $id) => ['category_id' => $id, 'percent' => $percent])->values()->all(),
            'projects' => collect($projects)->map(fn ($amount, $id) => ['project_id' => $id, 'amount' => $amount])->values()->all(),
        ]);
    }

    private function project(Category $category, array $state = []): Project
    {
        return Project::factory()->for($category)->create($state);
    }

    /** A sent plan that already put $amount into $project. */
    private function sentPlanWith(Project $project, int $amount, PlanStatus $status = PlanStatus::Submitted): InvestmentPlan
    {
        $plan = InvestmentPlan::factory()->for($this->investor)
            ->withAllocations([$this->construction->id => 60, $this->renovation->id => 40])
            ->create(['capital' => 100_000, 'status' => $status]);
        $plan->projects()->create(['project_id' => $project->id, 'amount' => $amount]);

        return $plan;
    }

    public function test_amounts_per_project_are_saved_and_zero_amounts_are_dropped(): void
    {
        $a = $this->project($this->construction);
        $b = $this->project($this->construction);
        $c = $this->project($this->renovation);

        $this->save([$a->id => 35_000, $b->id => 25_000, $c->id => 0])->assertRedirect('/portal/plan');

        $plan = $this->investor->investmentPlan()->first();
        $this->assertSame([$a->id => 35_000, $b->id => 25_000], $plan->projects()->pluck('amount', 'project_id')->all());
        $this->assertDatabaseHas('audit_logs', ['action' => 'plan.submitted']);
    }

    public function test_step_two_is_optional(): void
    {
        $this->save([])->assertRedirect();

        $this->assertSame(0, $this->investor->investmentPlan()->first()->projects()->count());
    }

    public function test_projects_cannot_take_more_than_the_category_amount(): void
    {
        $a = $this->project($this->construction);
        $b = $this->project($this->construction);

        // Construction is 60% of 100.000 € = 60.000 €.
        $this->save([$a->id => 40_000, $b->id => 20_001])->assertStatus(422)->assertJsonValidationErrors('projects');
        $this->save([$a->id => 40_000, $b->id => 20_000])->assertRedirect();
    }

    public function test_a_project_outside_the_chosen_categories_is_rejected(): void
    {
        $other = $this->project(Category::factory()->create());

        $this->save([$other->id => 10_000])->assertStatus(422)->assertJsonValidationErrors('projects');
    }

    public function test_completed_projects_cannot_be_chosen(): void
    {
        $done = Project::factory()->for($this->construction)->completed()->create();

        $this->save([$done->id => 10_000])->assertStatus(422)->assertJsonValidationErrors('projects.0.project_id');
    }

    public function test_money_in_use_cannot_be_moved_out_of_its_project(): void
    {
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $other = $this->project($this->construction);
        $this->sentPlanWith($building, 30_000);

        // Lower, removed, or the whole category dropped: all rejected.
        $this->save([$building->id => 20_000, $other->id => 10_000])->assertStatus(422)->assertJsonValidationErrors('projects');
        $this->save([$other->id => 30_000])->assertStatus(422)->assertJsonValidationErrors('projects');
        $this->save([], [$this->renovation->id => 100])->assertStatus(422)->assertJsonValidationErrors('projects');

        $this->assertSame(30_000, $this->investor->investmentPlan()->first()->projects()->value('amount'));
    }

    public function test_money_in_use_can_still_be_increased(): void
    {
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $this->sentPlanWith($building, 30_000, PlanStatus::Reviewed);

        $this->save([$building->id => 45_000])->assertRedirect();

        $this->assertSame(45_000, $this->investor->investmentPlan()->first()->projects()->value('amount'));
    }

    public function test_money_is_free_to_move_while_rem_has_not_started_using_it(): void
    {
        $open = $this->project($this->construction);
        $other = $this->project($this->construction);
        $this->sentPlanWith($open, 30_000);

        $this->save([$other->id => 30_000])->assertRedirect();

        $this->assertSame([$other->id => 30_000], $this->investor->investmentPlan()->first()->projects()->pluck('amount', 'project_id')->all());
    }

    public function test_money_in_a_category_rem_switched_off_does_not_block_the_plan(): void
    {
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $this->sentPlanWith($building, 30_000);
        $this->construction->update(['is_active' => false]);

        // The investor can no longer choose construction, so its locked money must not block the save.
        $this->save([], [$this->renovation->id => 100])->assertRedirect();
    }

    public function test_money_in_use_follows_a_project_rem_moved_to_another_category(): void
    {
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $this->sentPlanWith($building, 30_000);
        $rental = Category::factory()->create();
        $building->update(['category_id' => $rental->id]);

        // The plan page keeps the locked money, now under a category the sent plan does not have.
        $this->actingAs($this->investor)->get('/portal/plan')->assertOk()->assertInertia(fn ($page) => $page
            ->where("plan.locked.{$building->id}", 30_000)
            ->where('plan.projects.0.category_id', $rental->id));

        // Without that category the money has nowhere to stay; with it (as the plan page adds it) the plan goes through.
        $this->save([$building->id => 30_000])->assertStatus(422)->assertJsonValidationErrors('projects');
        $this->save([$building->id => 30_000], [$this->construction->id => 40, $this->renovation->id => 30, $rental->id => 30])->assertRedirect();

        $this->assertSame([$building->id => 30_000], $this->investor->investmentPlan()->first()->projects()->pluck('amount', 'project_id')->all());
    }

    public function test_admin_cannot_set_a_capital_below_the_money_in_use(): void
    {
        $admin = User::factory()->admin()->create();
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $this->sentPlanWith($building, 30_000);
        $data = ['name' => $this->investor->name, 'email' => $this->investor->email, 'locale' => 'mk'];

        // 30.000 € locked needs at least 30.000 € of capital (100%).
        $this->actingAs($admin)->put("/admin/investors/{$this->investor->id}", $data + ['capital' => 25_000])->assertSessionHasErrors('capital');
        $this->actingAs($admin)->put("/admin/investors/{$this->investor->id}", $data + ['capital' => 30_000])->assertSessionHasNoErrors();
        $this->assertSame(30_000, $this->investor->fresh()->capital);
    }

    public function test_completed_projects_stay_in_the_plan_as_history(): void
    {
        $done = $this->project($this->construction);
        $plan = $this->sentPlanWith($done, 30_000);
        $done->update(['status' => 'completed', 'actual_return' => 20, 'progress' => 100, 'completed_at' => now()]);

        $this->save([])->assertRedirect();

        $this->assertSame([$done->id => 30_000], $plan->projects()->pluck('amount', 'project_id')->all());
    }

    public function test_the_plan_page_shows_locked_amounts(): void
    {
        $building = $this->project($this->construction, ['funds_in_use' => true]);
        $this->sentPlanWith($building, 30_000);

        $this->actingAs($this->investor)->get('/portal/plan')->assertOk()->assertInertia(fn ($page) => $page
            ->where('capital', 100_000)
            ->where("plan.locked.{$building->id}", 30_000)
            ->where('plan.projects.0.locked', true));
    }

    public function test_admin_marks_that_a_projects_funds_are_in_use(): void
    {
        $admin = User::factory()->admin()->create();
        $project = $this->project($this->construction);
        $data = collect((new \App\Http\Resources\Admin\ProjectResource($project))->resolve())
            ->only(['category_id', 'name', 'location_mk', 'location_en', 'status', 'invested', 'target_value', 'target_return', 'progress', 'image_url', 'image_credit', 'description_mk', 'description_en'])
            ->all();

        $this->actingAs($admin)->put("/admin/projects/{$project->id}", $data + ['funds_in_use' => true])->assertRedirect();

        $this->assertTrue($project->fresh()->funds_in_use);
        $this->assertDatabaseHas('audit_logs', ['action' => 'project.updated']);
    }
}
