<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/** Demo data only: every figure here is simulated and labeled as such in the UI. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CategorySeeder::class,
            ProjectSeeder::class,
            UserSeeder::class,
        ]);
    }
}
