<?php

namespace Tests\Feature;

use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Existing databases: investors with a plan get that plan's capital, so both plan steps keep working. */
class CapitalBackfillTest extends TestCase
{
    use RefreshDatabase;

    public function test_investors_with_a_plan_get_its_capital(): void
    {
        $withPlan = User::factory()->create(['capital' => null]);
        InvestmentPlan::factory()->for($withPlan)->withTwoCategories()->create(['capital' => 120_000]);
        $withoutPlan = User::factory()->create(['capital' => null]);
        $alreadySet = User::factory()->create(['capital' => 90_000]);
        InvestmentPlan::factory()->for($alreadySet)->withTwoCategories()->create(['capital' => 10_000]);

        (require database_path('migrations/2026_12_12_000900_backfill_investor_capital.php'))->up();

        $this->assertSame(120_000, $withPlan->fresh()->capital);
        $this->assertNull($withoutPlan->fresh()->capital);
        $this->assertSame(90_000, $alreadySet->fresh()->capital);
    }
}
