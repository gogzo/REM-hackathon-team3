<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['investor', 'admin'])->default('investor')->index();
            $table->string('locale', 2)->default('mk');
            $table->boolean('is_public')->default(false);
            $table->string('public_alias', 64)->nullable()->unique();
            // Not in the original data model: needed for "enable/disable" of investors in the admin panel.
            $table->boolean('is_active')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropUnique(['public_alias']);
            $table->dropColumn(['role', 'locale', 'is_public', 'public_alias', 'is_active']);
        });
    }
};
