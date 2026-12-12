<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\PlanCalculator;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlanCalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_plan_has_a_weighted_return_of_27_2(): void
    {
        $this->seed(DatabaseSeeder::class);

        $plan = User::where('email', 'investor@rem.test')->first()->investmentPlan()->with('allocations.category')->first();
        $result = app(PlanCalculator::class)->forPlan($plan);

        $this->assertSame(27.2, $result['weighted_return']);
        $this->assertSame(200000, $result['capital']);
        $this->assertSame(100, $result['total_percent']);
        $this->assertSame(200000, $result['total_amount']);
    }

    public function test_amounts_and_contributions(): void
    {
        $result = app(PlanCalculator::class)->calculate(200000, [
            ['category_id' => 1, 'percent' => 35, 'historical_return' => 28.6],
            ['category_id' => 2, 'percent' => 65, 'historical_return' => 31.5],
        ]);

        $this->assertSame(70000, $result['rows'][0]['amount']);
        $this->assertSame(130000, $result['rows'][1]['amount']);
        $this->assertSame(10.01, $result['rows'][0]['contribution']);
        $this->assertSame(30.5, $result['weighted_return']);
    }

    public function test_empty_plan_is_zero(): void
    {
        $this->assertSame(0.0, app(PlanCalculator::class)->calculate(1000, [])['weighted_return']);
    }
}
