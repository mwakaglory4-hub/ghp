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
        Schema::create('facility_needs', function (Blueprint $table) {
            $table->id();

            // Uhusiano na kituo pamoja na aliyetuma (Medical Officer)
            $table->foreignId('facility_id')->constrained('facilities')->onDelete('cascade');
            $table->foreignId('submitted_by')->constrained('users')->onDelete('cascade');

            $table->string('need_title');
            $table->string('need_type'); // Mfano: Vifaa tiba, Majengo, Madawa
            $table->text('description');
            $table->integer('quantity')->default(1);
            $table->enum('priority', ['normal', 'urgent', 'critical'])->default('normal');
            $table->enum('status', ['pending', 'reviewed', 'approved', 'rejected'])->default('pending');

            // Sehemu ya Admin kujibu
            $table->text('admin_response')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users');

            // Kama hitaji likigeuka kuwa mradi (Project)
            $table->foreignId('linked_project')->nullable()->constrained('health_projects')->onDelete('set null');

            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamps(); // Hii inatengeneza updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('facility_needs');
    }
};
