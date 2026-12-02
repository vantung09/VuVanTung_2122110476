<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bouquets', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('flowers');
            $table->unsignedInteger('price');          // VND
            $table->string('image');                    // public path
            $table->boolean('on_rack')->default(false); // shown on the 3D rack
            $table->unsignedSmallInteger('rack_order')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('occasions', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('line');
            $table->string('bg', 9);
            $table->string('ink', 9);
            $table->string('accent', 9);
            $table->boolean('dark')->default(false);
            $table->string('tag')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('bouquet_occasion', function (Blueprint $table) {
            $table->foreignId('occasion_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bouquet_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->primary(['occasion_id', 'bouquet_id']);
        });

        Schema::create('stems', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->unsignedInteger('price');
            $table->string('image');
            $table->boolean('filler')->default(false);
            $table->boolean('big')->default(false);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('wraps', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('swatch', 9);
            $table->string('swatch_dark', 9);
            $table->unsignedInteger('price');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('sizes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('note');
            $table->decimal('multiplier', 4, 2);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('addons', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedInteger('price');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('seasons', function (Blueprint $table) {
            $table->id();
            $table->string('months');
            $table->string('name');
            $table->string('note');
            $table->foreignId('bouquet_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_now')->default(false);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code', 16)->unique();
            $table->string('type', 16);                 // bouquet | custom
            $table->string('title');
            $table->json('items');                      // snapshot of what was ordered
            $table->json('addons')->nullable();
            $table->string('size')->nullable();
            $table->date('delivery_date');
            $table->string('delivery_slot', 32);
            $table->string('card_message', 200)->nullable();
            $table->string('customer_name');
            $table->string('customer_phone', 20);
            $table->string('address');
            $table->unsignedInteger('total');
            $table->string('status', 16)->default('new');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['orders', 'seasons', 'addons', 'sizes', 'wraps', 'stems', 'bouquet_occasion', 'occasions', 'bouquets'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
