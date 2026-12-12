<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Databases that existed before REM set capitals: give every investor with a plan the capital of that plan,
 * so their plan keeps working (both steps need a capital). Investors without a plan wait for REM to set one.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')
            ->whereNull('capital')
            ->where('role', 'investor')
            ->update([
                'capital' => DB::raw('(select capital from investment_plans where investment_plans.user_id = users.id)'),
            ]);
    }

    public function down(): void
    {
        // Nothing to undo: the capital column itself is dropped by the previous migration.
    }
};
