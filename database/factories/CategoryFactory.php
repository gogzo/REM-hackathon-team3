<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'slug' => str($name)->slug()->toString(),
            'name_mk' => ucfirst($name),
            'name_en' => ucfirst($name),
            'short_mk' => ucfirst(strtok($name, ' ')),
            'short_en' => ucfirst(strtok($name, ' ')),
            'historical_return' => fake()->randomFloat(1, 5, 35),
            'icon' => 'house',
            'sort_order' => fake()->numberBetween(1, 50),
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}
