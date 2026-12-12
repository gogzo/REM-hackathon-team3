<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->index()->constrained()->restrictOnDelete();
            $table->string('name');
            $table->string('location');
            $table->enum('status', ['active', 'completed'])->index();
            $table->unsignedInteger('invested');
            $table->unsignedInteger('target_value');
            $table->decimal('target_return', 5, 2);
            $table->decimal('actual_return', 5, 2)->nullable();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->string('image_url', 500);
            $table->string('image_credit')->nullable();
            $table->text('description_mk');
            $table->text('description_en');
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
