<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Thêm trạng thái 'failed' và chuyển 'return' thành 'returned'
            DB::statement("ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'processing', 'completed', 'canceled', 'returned', 'failed') NOT NULL");

            // Cập nhật trạng thái 'return' thành 'returned'
            DB::table('orders')->where('status', 'return')->update(['status' => 'returned']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Khôi phục lại trạng thái 'return' và loại bỏ trạng thái 'failed'
            DB::statement("ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'processing', 'completed', 'canceled', 'return') NOT NULL");

            // Cập nhật trạng thái 'returned' thành 'return'
            DB::table('orders')->where('status', 'returned')->update(['status' => 'return']);
        });
    }
};