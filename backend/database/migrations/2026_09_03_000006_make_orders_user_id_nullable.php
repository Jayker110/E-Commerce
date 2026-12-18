<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        try {
            DB::statement('ALTER TABLE orders ALTER COLUMN user_id BIGINT NULL');
        } catch (\Throwable $e) {
            // Ignore if already nullable
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        try {
            DB::statement('ALTER TABLE orders ALTER COLUMN user_id BIGINT NOT NULL');
        } catch (\Throwable $e) {
            //
        }
    }
};
