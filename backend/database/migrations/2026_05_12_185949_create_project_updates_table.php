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
        Schema::create('project_updates', function (Blueprint $table) {
            $table->id();

            // Uhusiano na mradi
            $table->foreignId('project_id')->constrained('health_projects')->onDelete('cascade');

            $table->integer('progress_percentage'); // 0-100
            $table->text('update_description');
            $table->text('challenges')->nullable();

            // Sehemu ya picha na fedha
            $table->string('photo')->nullable(); // Jina la file la picha litakalohifadhiwa
            $table->decimal('budget_used', 15, 2)->default(0);

            // Nani aliyetoa ripoti hii
            $table->foreignId('updated_by')->constrained('users')->onDelete('cascade');

            $table->date('update_date'); // Tarehe rasmi ya ripoti
            $table->timestamps(); // Hii inatengeneza created_at yenyewe
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_updates');
    }
};
