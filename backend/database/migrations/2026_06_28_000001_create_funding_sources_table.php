<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('funding_sources', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255)->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // ── Seed default funding sources ──
        DB::table('funding_sources')->insert([
            ['name' => 'Government of Tanzania', 'description' => 'Tanzanian Government Budget'],
            ['name' => 'World Health Organization (WHO)', 'description' => 'WHO Funding'],
            ['name' => 'UNICEF', 'description' => 'UNICEF Support'],
            ['name' => 'World Bank', 'description' => 'World Bank Funding'],
            ['name' => 'African Development Bank', 'description' => 'AfDB Financing'],
            ['name' => 'Local Government Budget', 'description' => 'Local Council Funds'],
            ['name' => 'Private Donors', 'description' => 'Private Sector Contributions'],
            ['name' => 'NGO Support', 'description' => 'Non-Governmental Organizations'],
            ['name' => 'Other', 'description' => 'Other Funding Sources'],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('funding_sources');
    }
};
