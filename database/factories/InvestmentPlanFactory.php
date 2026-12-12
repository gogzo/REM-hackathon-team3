<?php

namespace Database\Factories;

use App\Enums\PlanStatus;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvestmentPlan>
 */
class InvestmentPlanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'capital' => 100_000,
            'status' => PlanStatus::Submitted,
            'submitted_at' => now(),
        ];
    }

    /** @param array<int, int> $split category id => percent */
    public function withAllocations(array $split): static
    {
        return $this->afterCreating(function (InvestmentPlan $plan) use ($split) {
            foreach ($split as $categoryId => $percent) {
                $plan->allocations()->create(['category_id' => $categoryId, 'percent' => $percent]);
            }
        });
    }

    /** A plan split evenly over two fresh categories. */
    public function withTwoCategories(): static
    {
        return $this->afterCreating(function (InvestmentPlan $plan) {
            foreach (Category::factory()->count(2)->create() as $category) {
                $plan->allocations()->create(['category_id' => $category->id, 'percent' => 50]);
            }
        });
    }
}
