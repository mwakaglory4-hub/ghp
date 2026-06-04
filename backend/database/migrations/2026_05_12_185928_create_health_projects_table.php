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
        Schema::create('health_projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_name', 255);
            $table->string('project_type'); // Mfano: Construction, Equipment, Training

            // Mahusiano (Foreign Keys)
            $table->foreignId('facility_id')->constrained('facilities')->onDelete('cascade');
            $table->string('ward', 100);

            $table->text('description')->nullable();
            $table->string('funding_source')->nullable(); // Mfano: Serikali, World Bank, Wadau

            $table->date('start_date');
            $table->date('end_date');

            $table->decimal('budget', 15, 2);
            $table->integer('progress')->default(0); // Progress percentage (0-100)

            $table->enum('status', ['pending', 'ongoing', 'completed', 'overdue', 'planned'])->default('pending');

            // Wahusika (Users)
            $table->foreignId('coordinator_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');

            $table->timestamps(); // Hii inatengeneza created_at na updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('health_projects');
    }
};
