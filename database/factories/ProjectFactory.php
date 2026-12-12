<?php

namespace Database\Factories;

use App\Enums\ProjectStatus;
use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        $invested = fake()->numberBetween(5, 40) * 10_000;

        return [
            'category_id' => Category::factory(),
            'name' => fake()->unique()->company().' Residence',
            'location_mk' => fake()->city(),
            'location_en' => fake()->city(),
            'status' => ProjectStatus::Active,
            'invested' => $invested,
            'target_value' => (int) round($invested * 1.25),
            'target_return' => 25.0,
            'actual_return' => null,
            'progress' => fake()->numberBetween(5, 95),
            'image_url' => 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=70',
            'image_credit' => 'Unsplash',
            'description_mk' => fake()->sentence(12),
            'description_en' => fake()->sentence(12),
            'completed_at' => null,
            'funds_in_use' => false,
        ];
    }

    /** REM has started using the money (construction or work has begun). */
    public function fundsInUse(): static
    {
        return $this->state(fn () => ['funds_in_use' => true]);
    }

    public function completed(float $actualReturn = 20.0): static
    {
        return $this->state(fn () => [
            'status' => ProjectStatus::Completed,
            'actual_return' => $actualReturn,
            'progress' => 100,
            'completed_at' => now()->subMonths(3),
        ]);
    }
}
