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
            $table->string('title')->nullable(); 
            $table->text('message'); 
            $table->foreignId('target_user_id')->nullable()->constrained('users')->onDelete('cascade'); 
            $table->boolean('is_broadcast')->default(false); // gửi tới nhiều người
            $table->enum('user_type', ['admin', 'client']); 
            $table->boolean('is_read')->default(false);
            $table->timestamps();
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
