<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Composition of a product: which flower stems it is made of and how many of each.
     */
    public function up(): void
    {
        Schema::create('bouquet_stem', function (Blueprint $table) {
            $table->foreignId('bouquet_id')->constrained()->cascadeOnDelete();
            $table->foreignId('stem_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('qty')->default(1);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->primary(['bouquet_id', 'stem_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bouquet_stem');
    }
};
