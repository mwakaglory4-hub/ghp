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
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            // Inatengeneza uhusiano na project, ikifutwa na budget inafutika
            $table->foreignId('project_id')->unique()->constrained('health_projects')->onDelete('cascade');

            $table->decimal('allocated_amount', 15, 2);
            $table->decimal('spent_amount', 15, 2)->default(0.00);

            // Hii itarekodi muda wa mwisho bajeti ilipofanyiwa mabadiliko
            $table->timestamp('last_updated')->nullable();

            $table->timestamps(); // Hii inatoa created_at na updated_at za Laravel standard
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
