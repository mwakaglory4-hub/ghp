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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('title');
            $table->text('message');
            $table->string('type'); // Mfano: 'project', 'budget', 'need'
            $table->string('color')->default('blue'); // Kwa ajili ya muonekano wa dashboard

            $table->boolean('is_read')->default(false);

            // Sehemu ya SMS
            $table->boolean('sms_sent')->default(false);
            $table->string('sms_status')->nullable(); // Mfano: 'Sent', 'Failed', 'Delivered'

            // Hizi zinatusaidia kujua notification inahusu nini hasa (mfano: Project ID ipi?)
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('reference_type')->nullable();

            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
