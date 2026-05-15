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
    Schema::create('facilities', function (Blueprint $table) {
        $table->id();
        $table->string('facility_name', 150);
        $table->enum('facility_type', ['hospital', 'health_center', 'dispensary', 'clinic']);
        $table->string('ward', 100);
        $table->string('phone', 20)->nullable(); // Namba ya simu ya kituo
        $table->timestamps(); // Hii inatengeneza created_at na updated_at
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('facilities');
    }
};
