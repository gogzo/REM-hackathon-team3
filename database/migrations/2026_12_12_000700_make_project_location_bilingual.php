<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Project location in both languages, like the name and description fields.
 * Existing rows get their current (Macedonian) location copied into location_en,
 * so no project is left without one; an admin can then translate it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->renameColumn('location', 'location_mk');
        });

        Schema::table('projects', function (Blueprint $table) {
            // The default only lets the column be added to existing rows; the app always sets it.
            $table->string('location_en')->default('')->after('location_mk');
        });

        DB::table('projects')->update(['location_en' => DB::raw('location_mk')]);
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn('location_en');
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->renameColumn('location_mk', 'location');
        });
    }
};
