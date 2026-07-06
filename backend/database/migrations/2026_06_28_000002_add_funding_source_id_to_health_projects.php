<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('health_projects', function (Blueprint $table) {
            // Add funding_source_id to reference the funding_sources table
            if (!Schema::hasColumn('health_projects', 'funding_source_id')) {
                $table->foreignId('funding_source_id')->nullable()->after('funding_source')->constrained('funding_sources')->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('health_projects', function (Blueprint $table) {
            if (Schema::hasColumn('health_projects', 'funding_source_id')) {
                $table->dropForeign(['funding_source_id']);
                $table->dropColumn('funding_source_id');
            }
        });
    }
};
