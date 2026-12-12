<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\ProjectUpdate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProjectUpdate>
 */
class ProjectUpdateFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'title_mk' => fake()->sentence(4),
            'title_en' => fake()->sentence(4),
            'body_mk' => fake()->sentence(10),
            'body_en' => fake()->sentence(10),
            'published_at' => fake()->dateTimeBetween('-6 months'),
        ];
    }
}
