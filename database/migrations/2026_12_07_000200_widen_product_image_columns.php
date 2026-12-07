<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Allow product / category images to be full external URLs (CDN links are often longer than 255 chars).
     */
    public function up(): void
    {
        Schema::table('bouquets', function (Blueprint $table) {
            $table->text('image')->change();
        });
        Schema::table('categories', function (Blueprint $table) {
            $table->text('image')->nullable()->change();
        });
        Schema::table('order_items', function (Blueprint $table) {
            $table->text('product_image')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('bouquets', function (Blueprint $table) {
            $table->string('image')->change();
        });
        Schema::table('categories', function (Blueprint $table) {
            $table->string('image')->nullable()->change();
        });
        Schema::table('order_items', function (Blueprint $table) {
            $table->string('product_image')->nullable()->change();
        });
    }
};
