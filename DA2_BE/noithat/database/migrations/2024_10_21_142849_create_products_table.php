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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2);
            $table->decimal('discount', 4, 2)->default(0);
            $table->integer('quantity')->default(0);
            $table->json('images')->nullable();
            $table->boolean('status')->default(true);
            $table->decimal('weight', 10, 2)->nullable();
            $table->string('size')->nullable(); // WxH;
            $table->json('colors');
            $table->json('tags');
            $table->foreignId('category_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('slug')->unique();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
