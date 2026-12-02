<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 25)->nullable()->after('email');
            $table->string('address')->nullable()->after('phone');
            $table->string('role', 20)->default('member')->after('password');
            $table->string('status', 20)->default('active')->after('role');
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('site_name')->default('Tùng Flower');
            $table->string('tagline')->default('Flower Atelier');
            $table->string('logo')->nullable();
            $table->string('favicon')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('zalo', 30)->nullable();
            $table->string('address')->nullable();
            $table->string('hours')->nullable();
            $table->string('facebook_url')->nullable();
            $table->string('instagram_url')->nullable();
            $table->string('tiktok_url')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('seo_keywords')->nullable();
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->boolean('featured')->default(false);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('brands', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('origin')->nullable();
            $table->text('description')->nullable();
            $table->string('logo')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::table('bouquets', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->after('id')->constrained('categories')->nullOnDelete();
            $table->foreignId('brand_id')->nullable()->after('category_id')->constrained('brands')->nullOnDelete();
            $table->string('sku', 40)->nullable()->after('slug');
            $table->unsignedInteger('sale_price')->nullable()->after('price');
            $table->unsignedInteger('stock')->default(25)->after('sale_price');
            $table->unsignedInteger('sold_count')->default(0)->after('stock');
            $table->boolean('is_new')->default(true)->after('sold_count');
            $table->text('description')->nullable()->after('flowers');
        });

        Schema::create('post_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_category_id')->nullable()->constrained('post_categories')->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content');
            $table->string('thumbnail')->nullable();
            $table->string('author')->default('Tùng Flower Atelier');
            $table->unsignedInteger('views')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->longText('content');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('url');
            $table->string('position', 20)->default('header'); // header | footer
            $table->string('target', 16)->default('_self');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('image');
            $table->string('link_url')->nullable();
            $table->string('button_text')->nullable();
            $table->string('position', 20)->default('hero');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('promotions', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name');
            $table->string('type', 16)->default('percent'); // percent | fixed
            $table->unsignedInteger('value');
            $table->unsignedInteger('min_order_amount')->default(0);
            $table->unsignedInteger('max_discount')->nullable();
            $table->unsignedInteger('usage_limit')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->nullOnDelete();
            $table->string('customer_email')->nullable()->after('customer_phone');
            $table->string('payment_method', 30)->default('cod')->after('address');
            $table->unsignedInteger('subtotal')->default(0)->after('payment_method');
            $table->unsignedInteger('discount_amount')->default(0)->after('subtotal');
            $table->foreignId('promotion_id')->nullable()->after('discount_amount')->constrained('promotions')->nullOnDelete();
            $table->string('promo_code', 40)->nullable()->after('promotion_id');
            $table->string('cancel_reason')->nullable()->after('status');
            $table->text('note')->nullable()->after('cancel_reason');
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('bouquet_id')->nullable()->constrained('bouquets')->nullOnDelete();
            $table->string('product_name');
            $table->string('product_image')->nullable();
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('line_total');
            $table->json('meta')->nullable();
            $table->timestamps();
        });

        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20);
            $table->string('note')->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->nullable();
            $table->string('phone', 25)->nullable();
            $table->string('subject')->nullable();
            $table->text('message');
            $table->string('status', 20)->default('new'); // new | replied | resolved
            $table->text('admin_reply')->nullable();
            $table->timestamp('replied_at')->nullable();
            $table->timestamps();
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->string('code', 24)->unique();
            $table->string('type', 10); // in | out
            $table->string('partner_name')->nullable();
            $table->string('reason')->nullable();
            $table->text('note')->nullable();
            $table->unsignedInteger('total_qty')->default(0);
            $table->unsignedBigInteger('total_value')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('stock_movement_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stock_movement_id')->constrained('stock_movements')->cascadeOnDelete();
            $table->foreignId('bouquet_id')->constrained('bouquets')->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('unit_cost')->default(0);
            $table->unsignedInteger('stock_after')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach ([
            'stock_movement_items',
            'stock_movements',
            'contacts',
            'order_status_histories',
            'order_items',
        ] as $t) {
            Schema::dropIfExists($t);
        }

        Schema::table('orders', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropConstrainedForeignId('promotion_id');
            $table->dropColumn(['customer_email', 'payment_method', 'subtotal', 'discount_amount', 'promo_code', 'cancel_reason', 'note']);
        });

        foreach (['promotions', 'banners', 'menus', 'pages', 'posts', 'post_categories'] as $t) {
            Schema::dropIfExists($t);
        }

        Schema::table('bouquets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('category_id');
            $table->dropConstrainedForeignId('brand_id');
            $table->dropColumn(['sku', 'sale_price', 'stock', 'sold_count', 'is_new', 'description']);
        });

        Schema::dropIfExists('brands');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('site_settings');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'address', 'role', 'status']);
        });
    }
};
