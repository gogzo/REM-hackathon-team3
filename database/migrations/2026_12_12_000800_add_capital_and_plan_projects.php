<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * - users.capital: the amount REM has set for the investor. Investors cannot change it themselves.
 * - projects.funds_in_use: REM has started using the money (construction or work has begun), so investors
 *   can no longer move what they already put into this project.
 * - plan_projects: the plan's second step, how much of a category's amount goes into which project.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedInteger('capital')->nullable();
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->boolean('funds_in_use')->default(false);
        });

        Schema::create('plan_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investment_plan_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->index()->constrained()->cascadeOnDelete();
            $table->unsignedInteger('amount');

            $table->unique(['investment_plan_id', 'project_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_projects');

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn('funds_in_use');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('capital');
        });
    }
};
