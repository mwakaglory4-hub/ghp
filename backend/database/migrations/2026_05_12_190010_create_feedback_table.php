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
        Schema::create('feedback', function (Blueprint $table) {
            $table->id();

            // Uhusiano na mradi husika
            $table->foreignId('project_id')->nullable()->constrained('health_projects')->onDelete('cascade');

            $table->string('citizen_name')->default('Anonymous');
            $table->text('comment');
            $table->string('category'); // Mfano: Pongezi, Malalamiko, Ushauri
            $table->integer('rating')->nullable(); // Mfano: 1 hadi 5 nyota

            // Hali ya maoni (kama yameshughulikiwa)
            $table->enum('status', ['pending', 'reviewed', 'resolved'])->default('pending');

            // Sehemu ya Admin kujibu mwananchi
            $table->text('admin_response')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users');
            $table->timestamp('responded_at')->nullable();

            $table->timestamps(); // Hii inatengeneza created_at yenyewe
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('feedback');
    }
};
