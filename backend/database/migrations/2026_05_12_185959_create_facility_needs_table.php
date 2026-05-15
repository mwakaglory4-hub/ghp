<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facility_needs', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('facility_id');
            $table->unsignedBigInteger('submitted_by');
            $table->string('need_title', 255);
            $table->enum('need_type', ['equipment', 'construction', 'medicine', 'other']);
            $table->text('description');
            $table->string('quantity', 100)->nullable();
            $table->enum('priority', ['high', 'medium', 'low'])->default('medium');
            $table->enum('status', ['received', 'inprogress', 'approved', 'rejected'])->default('received');
            $table->text('admin_response')->nullable();
            $table->unsignedBigInteger('responded_by')->nullable();
            $table->unsignedBigInteger('linked_project')->nullable();
            $table->timestamps();

            $table->foreign('facility_id')
                  ->references('id')
                  ->on('facilities')
                  ->onDelete('restrict')
                  ->onUpdate('cascade');

            $table->foreign('submitted_by')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict')
                  ->onUpdate('cascade');

            $table->foreign('responded_by')
                  ->references('id')
                  ->on('users')
                  ->onDelete('set null')
                  ->onUpdate('cascade');

            $table->foreign('linked_project')
                  ->references('id')
                  ->on('health_projects')
                  ->onDelete('set null')
                  ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facility_needs');
    }
};
