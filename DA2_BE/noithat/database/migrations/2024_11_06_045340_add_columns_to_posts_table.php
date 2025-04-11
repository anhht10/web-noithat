<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddColumnsToPostsTable extends Migration
{
    public function up()
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->string('status')->default('draft')->after('content');
            $table->string('category')->nullable()->after('status');
            $table->integer('views')->default(0)->after('category');
            $table->enum('role', ['admin', 'user'])->default('user')->after('views');
        });
    }

    public function down()
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->dropColumn('category');
            $table->dropColumn('views');
            $table->dropColumn('role');
        });
    }
}