<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_updates', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('project_id');
            $table->integer('progress_percentage');
            $table->text('update_description');
            $table->text('challenges')->nullable();
            $table->string('photo', 500)->nullable();
            $table->decimal('budget_used', 15, 2)->default(0);
            $table->unsignedBigInteger('updated_by');
            $table->date('update_date');
            $table->timestamps();

            $table->foreign('project_id')
                  ->references('id')
                  ->on('health_projects')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');

            $table->foreign('updated_by')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict')
                  ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_updates');
    }
};
