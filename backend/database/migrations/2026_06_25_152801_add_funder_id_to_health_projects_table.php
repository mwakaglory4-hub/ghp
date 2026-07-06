<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('health_projects', function (Blueprint $table) {
            // Tunatengeneza uhusiano (Foreign Key) kwenda kwenye meza ya funders
            $table->foreignId('funder_id')->nullable()->constrained('funders')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('health_projects', function (Blueprint $table) {
            $table->dropForeign(['funder_id']);
            $table->dropColumn('funder_id');
        });
    }
};
