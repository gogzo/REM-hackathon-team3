<?php

namespace Tests\Feature;

use App\Enums\PlanStatus;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlanSaveTest extends TestCase
{
    use RefreshDatabase;

    private User $investor;

    /** @var \Illuminate\Support\Collection<int, Category> */
    private $categories;

    protected function setUp(): void
    {
        parent::setUp();
        $this->investor = User::factory()->create();
        $this->categories = Category::factory()->count(3)->create();
    }

    private function save(array $percents, array $extra = [])
    {
        $allocations = [];
        foreach ($percents as $i => $percent) {
            $allocations[] = ['category_id' => $this->categories[$i]->id, 'percent' => $percent];
        }

        return $this->actingAs($this->investor)->putJson('/portal/plan', ['allocations' => $allocations] + $extra);
    }

    public function test_sum_of_99_is_rejected(): void
    {
        $this->save([50, 49])->assertStatus(422)->assertJsonValidationErrors('allocations');
        $this->assertDatabaseCount('investment_plans', 0);
    }

    public function test_sum_of_101_is_rejected(): void
    {
        $this->save([50, 51])->assertStatus(422)->assertJsonValidationErrors('allocations');
    }

    public function test_exactly_100_is_accepted_and_submitted(): void
    {
        $this->save([35, 35, 30])->assertRedirect('/portal/plan');

        $plan = $this->investor->investmentPlan()->with('allocations')->first();
        $this->assertSame(PlanStatus::Submitted, $plan->status);
        $this->assertNotNull($plan->submitted_at);
        $this->assertSame(200000, $plan->capital);
        $this->assertSame(100, $plan->allocations->sum('percent'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'plan.submitted', 'user_id' => $this->investor->id]);
    }

    public function test_saving_again_replaces_the_allocations(): void
    {
        $this->save([50, 50]);
        $this->save([100])->assertRedirect();

        $this->assertSame(1, $this->investor->investmentPlan()->first()->allocations()->count());
        $this->assertDatabaseCount('investment_plans', 1);
    }

    public function test_duplicate_categories_are_rejected(): void
    {
        $id = $this->categories[0]->id;

        $this->actingAs($this->investor)->putJson('/portal/plan', [
            'allocations' => [['category_id' => $id, 'percent' => 50], ['category_id' => $id, 'percent' => 50]],
        ])->assertStatus(422)->assertJsonValidationErrors('allocations.0.category_id');
    }

    public function test_inactive_category_is_rejected(): void
    {
        $this->categories[1]->update(['is_active' => false]);

        $this->save([50, 50])->assertStatus(422)->assertJsonValidationErrors('allocations.1.category_id');
    }

    public function test_the_capital_comes_from_the_account_not_the_request(): void
    {
        // Only REM sets the capital: a capital sent by the investor is ignored.
        $this->save([100], ['capital' => 5_000_000])->assertRedirect();

        $this->assertSame(200000, $this->investor->investmentPlan()->value('capital'));
    }

    public function test_a_plan_cannot_be_sent_before_rem_sets_the_capital(): void
    {
        $this->investor->forceFill(['capital' => null])->save();

        $this->save([100])->assertStatus(422)->assertJsonValidationErrors('capital');
        $this->assertDatabaseCount('investment_plans', 0);
    }

    public function test_investor_cannot_update_another_investors_plan(): void
    {
        $other = User::factory()->create();
        $otherPlan = InvestmentPlan::factory()->for($other)->withAllocations([$this->categories[0]->id => 100])->create(['capital' => 50000]);

        // A smuggled user_id / plan id is ignored: the save always lands on the caller's own plan.
        $this->save([100], ['user_id' => $other->id, 'id' => $otherPlan->id, 'investment_plan_id' => $otherPlan->id])->assertRedirect();

        $this->assertSame(50000, $otherPlan->fresh()->capital);
        $this->assertSame($this->categories[0]->id, $otherPlan->allocations()->value('category_id'));
        $this->assertSame(200000, $this->investor->investmentPlan()->value('capital'));
    }

    public function test_investor_cannot_read_another_investors_plan(): void
    {
        $other = User::factory()->create();
        $otherPlan = InvestmentPlan::factory()->for($other)->withTwoCategories()->create(['capital' => 777777]);

        $this->assertFalse($this->investor->can('view', $otherPlan));
        $this->assertFalse($this->investor->can('update', $otherPlan));
        $this->actingAs($this->investor)->get("/admin/plans/{$otherPlan->id}")->assertForbidden();

        // The investor's own page never carries another investor's capital.
        $this->actingAs($this->investor)->get('/portal/plan')->assertOk()->assertDontSee('777777');
    }

    public function test_audit_log_is_not_written_on_failed_save(): void
    {
        $this->save([10]);
        $this->assertSame(0, AuditLog::count());
    }
}
