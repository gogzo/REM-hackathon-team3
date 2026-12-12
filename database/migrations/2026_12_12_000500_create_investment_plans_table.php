<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investment_plans', function (Blueprint $table) {
            $table->id();
            // One plan per investor.
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedInteger('capital');
            $table->enum('status', ['draft', 'submitted', 'reviewed'])->default('draft')->index();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->index()->constrained('users')->nullOnDelete();
            $table->text('admin_note')->nullable();
            $table->timestamps();
        });

        Schema::create('plan_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investment_plan_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->index()->constrained()->restrictOnDelete();
            $table->unsignedTinyInteger('percent');

            // Also serves as the index for investment_plan_id lookups.
            $table->unique(['investment_plan_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_allocations');
        Schema::dropIfExists('investment_plans');
    }
};
