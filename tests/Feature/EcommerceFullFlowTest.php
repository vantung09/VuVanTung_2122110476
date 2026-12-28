<?php

namespace Tests\Feature;

use App\Mail\PasswordResetOtpMail;
use App\Models\Bouquet;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EcommerceFullFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_storefront_home_catalog_filters_and_404_rules(): void
    {
        $this->get('/')->assertOk();

        // Enforce database cache driver so back-to-back calls verify real SQLite serialization
        config(['cache.default' => 'database']);

        $catRes1 = $this->getJson('/api/catalog')->assertOk();
        $catRes = $this->getJson('/api/catalog')->assertOk();

        $catRes->assertJsonStructure([
            'rack',
            'featured_categories',
            'new_products',
            'best_sellers',
            'banners',
            'menus' => ['header', 'footer'],
            'latest_posts',
            'sizes',
            'addons',
            'shop',
        ]);
        $this->assertTrue(array_is_list($catRes1->json('addons')));
        $this->assertTrue(array_is_list($catRes->json('addons')));
        $this->assertTrue(array_is_list($catRes->json('sizes')));
        $this->assertTrue(array_is_list($catRes->json('rack')));
        $this->assertTrue(array_is_list($catRes->json('menus.header')));

        // Product filter, search, sort & pagination
        $prodRes = $this->getJson('/api/products?sort=price_asc&per_page=6')->assertOk();
        $this->assertNotEmpty($prodRes->json('data'));
        $this->assertArrayHasKey('meta', $prodRes->json());

        $firstSlug = $prodRes->json('data.0.slug');
        $this->get("/san-pham/{$firstSlug}")->assertOk();
        $this->getJson("/api/products/{$firstSlug}")->assertOk()->assertJsonPath('product.slug', $firstSlug);

        // Hidden or missing product, post, static page must return real HTTP 404
        $bouquet = Bouquet::where('slug', $firstSlug)->firstOrFail();
        $bouquet->update(['active' => false]);
        $this->get("/san-pham/{$firstSlug}")->assertNotFound();
        $this->getJson("/api/products/{$firstSlug}")->assertNotFound();

        $post = Post::firstOrFail();
        $this->get("/bai-viet/{$post->slug}")->assertOk();
        $post->update(['active' => false]);
        $this->get("/bai-viet/{$post->slug}")->assertNotFound();

        $page = Page::firstOrFail();
        $this->get("/trang/{$page->slug}")->assertOk();
        $page->update(['active' => false]);
        $this->get("/trang/{$page->slug}")->assertNotFound();

        $this->get('/duong-dan-khong-ton-tai-xyz')->assertNotFound();
    }

    public function test_member_auth_cart_promo_checkout_and_cancel_restores_stock(): void
    {
        // 1. Register new member
        $reg = $this->postJson('/api/auth/register', [
            'name' => 'Lê Minh Thư',
            'email' => 'minhthu@example.com',
            'phone' => '0912345678',
            'address' => '18 Phan Đình Phùng, Ba Đình, Hà Nội',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
        ])->assertCreated();

        $userId = $reg->json('user.id');
        $this->assertNotNull($userId);

        // 2. Forgot & Reset password flow (OTP is emailed to the member)
        Mail::fake();
        $otpRes = $this->postJson('/api/auth/forgot-password', [
            'email' => 'minhthu@example.com',
        ])->assertOk();
        $otpRes->assertJsonMissingPath('dev_otp');
        $otp = '';
        Mail::assertSent(PasswordResetOtpMail::class, function (PasswordResetOtpMail $mail) use (&$otp): bool {
            $otp = $mail->otpCode;

            return $mail->hasTo('minhthu@example.com');
        });
        $this->assertMatchesRegularExpression('/^\d{6}$/', $otp);

        $this->postJson('/api/auth/reset-password', [
            'email' => 'minhthu@example.com',
            'token' => $otp,
            'password' => 'NewPass@123',
            'password_confirmation' => 'NewPass@123',
        ])->assertOk();

        // 3. Update profile
        $this->putJson('/api/member/profile', [
            'name' => 'Lê Minh Thư Updated',
            'phone' => '0987654321',
            'address' => '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        ])->assertOk()->assertJsonPath('user.name', 'Lê Minh Thư Updated');

        // 4. Add to cart & verify real-time stock limit check
        $bouquet = Bouquet::where('active', true)->where('stock', '>=', 5)->firstOrFail();
        $initialStock = $bouquet->stock;

        $this->postJson('/api/cart/items', [
            'type' => 'bouquet',
            'bouquet_id' => $bouquet->id,
            'quantity' => $initialStock + 5,
        ])->assertStatus(422);

        $cartRes = $this->postJson('/api/cart/items', [
            'type' => 'bouquet',
            'bouquet_id' => $bouquet->id,
            'quantity' => 2,
        ])->assertOk();

        $itemKey = $cartRes->json('cart.items.0.key');
        $this->patchJson("/api/cart/items/{$itemKey}", ['quantity' => 3])
            ->assertOk()
            ->assertJsonPath('cart.total_qty', 3);

        // 5. Check promo code CHAOHE10
        $subtotal = $bouquet->effectivePrice() * 3;
        $promoCheck = $this->postJson('/api/promotions/check', [
            'code' => 'CHAOHE10',
            'subtotal' => $subtotal,
        ])->assertOk();
        $this->assertTrue($promoCheck->json('discount_amount') > 0);

        // 6. Checkout deducts stock & clears cart
        $checkoutRes = $this->postJson('/api/checkout', [
            'customer_name' => 'Lê Minh Thư',
            'customer_phone' => '0987654321',
            'address' => '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
            'payment_method' => 'cod',
            'delivery_day' => 1,
            'delivery_slot' => '10:00 – 12:00',
            'promo_code' => 'CHAOHE10',
            'card_message' => 'Chúc mừng sinh nhật!',
        ])->assertCreated();

        $orderCode = $checkoutRes->json('code');
        $this->assertEquals($initialStock - 3, $bouquet->fresh()->stock);
        $this->getJson('/api/cart')->assertOk()->assertJsonPath('total_qty', 0);

        // 7. Member views history & detail, then self-cancels while pending -> restores stock!
        $this->getJson('/api/member/orders')->assertOk()->assertJsonPath('data.0.code', $orderCode);
        $this->getJson("/api/member/orders/{$orderCode}")->assertOk()->assertJsonPath('order.can_cancel', true);

        $this->postJson("/api/member/orders/{$orderCode}/cancel", [
            'reason' => 'Đổi ngày nhận hoa sang tuần sau',
        ])->assertOk()->assertJsonPath('order.status', 'cancelled');

        $this->assertEquals($initialStock, $bouquet->fresh()->stock);
    }

    public function test_admin_guard_relational_constraints_stock_movements_and_contact_workflow(): void
    {
        // Guest accessing /admin redirects to /admin/login; /api/admin/* returns 401
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->getJson('/api/admin/dashboard')->assertStatus(401);

        // Submit public contact
        $contactRes = $this->postJson('/api/contacts', [
            'name' => 'Trần Quốc Bảo',
            'email' => 'quocbao@example.com',
            'phone' => '0909123456',
            'subject' => 'Đặt hoa khai trương công ty',
            'message' => 'Cần tư vấn 3 kệ hoa khai trương tông vàng đồng giao sáng thứ Sáu.',
        ])->assertCreated();
        $contactId = $contactRes->json('id');

        // Login as Admin
        $this->postJson('/api/admin/login', [
            'email' => 'admin@tungflower.vn',
            'password' => 'Admin@123',
        ])->assertOk();

        $this->get('/admin')->assertOk();
        $this->getJson('/api/admin/dashboard')->assertOk();

        // Relational constraint: cannot delete Category or Brand that has products
        $linkedCat = Category::whereHas('bouquets')->firstOrFail();
        $this->deleteJson("/api/admin/categories/{$linkedCat->id}")->assertStatus(422);

        $linkedBrand = Brand::whereHas('bouquets')->firstOrFail();
        $this->deleteJson("/api/admin/brands/{$linkedBrand->id}")->assertStatus(422);

        // Empty category can be created and deleted cleanly
        $newCat = $this->postJson('/api/admin/categories', [
            'name' => 'Danh mục thử nghiệm',
            'active' => true,
        ])->assertCreated();
        $this->deleteJson('/api/admin/categories/'.$newCat->json('data.id'))->assertOk();

        // Stock In (NK) & Stock Out (XK) validation and stock sync
        $product = Bouquet::firstOrFail();
        $startStock = $product->stock;

        $this->postJson('/api/admin/stock-movements', [
            'type' => 'in',
            'partner_name' => 'Đà Lạt Hasfarm',
            'reason' => 'Nhập bổ sung sáng sớm',
            'items' => [
                ['bouquet_id' => $product->id, 'quantity' => 10, 'unit_cost' => 300000],
            ],
        ])->assertCreated();
        $this->assertEquals($startStock + 10, $product->fresh()->stock);

        // Stock Out exceeding available stock must fail with 422
        $this->postJson('/api/admin/stock-movements', [
            'type' => 'out',
            'partner_name' => 'Xuất hủy',
            'reason' => 'Quá tồn kho',
            'items' => [
                ['bouquet_id' => $product->id, 'quantity' => $startStock + 999],
            ],
        ])->assertStatus(422);

        // Valid Stock Out decrements stock
        $this->postJson('/api/admin/stock-movements', [
            'type' => 'out',
            'partner_name' => 'Sự kiện nội bộ',
            'reason' => 'Trưng bày showroom',
            'items' => [
                ['bouquet_id' => $product->id, 'quantity' => 4, 'unit_cost' => 300000],
            ],
        ])->assertCreated();
        $this->assertEquals($startStock + 6, $product->fresh()->stock);

        // Product with stock movement history cannot be hard-deleted
        $this->deleteJson("/api/admin/products/{$product->id}")->assertStatus(422);

        // Contact constraint: cannot delete 'new' contact until replied/resolved
        $this->deleteJson("/api/admin/contacts/{$contactId}")->assertStatus(422);
        $this->patchJson("/api/admin/contacts/{$contactId}/reply", [
            'status' => 'resolved',
            'admin_reply' => 'Đã gọi tư vấn và chốt mẫu kệ hoa khai trương cho anh Bảo.',
        ])->assertOk();
        $this->deleteJson("/api/admin/contacts/{$contactId}")->assertOk();

        // Member lock/unlock
        $member = User::where('role', 'member')->firstOrFail();
        $this->patchJson("/api/admin/members/{$member->id}/toggle-lock")
            ->assertOk()
            ->assertJsonPath('status', 'locked');
        $this->patchJson("/api/admin/members/{$member->id}/toggle-lock")
            ->assertOk()
            ->assertJsonPath('status', 'active');
    }
}
