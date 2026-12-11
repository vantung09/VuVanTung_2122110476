<?php

namespace Tests\Feature;

use App\Models\Bouquet;
use App\Models\Order;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiV1Test extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function orderPayload(Bouquet $product, int $qty = 2): array
    {
        return [
            'items' => [['product_id' => $product->id, 'quantity' => $qty]],
            'customer_name' => 'Nguyễn Văn A',
            'customer_phone' => '0901234567',
            'address' => '12 Phan Đình Phùng, Ba Đình, Hà Nội',
            'payment_method' => 'cod',
            'delivery_day' => 1,
            'delivery_slot' => '10:00 – 12:00',
        ];
    }

    private function inStockProduct(): Bouquet
    {
        $product = Bouquet::where('active', true)->firstOrFail();
        $product->update(['stock' => 10]);

        return $product->fresh();
    }

    public function test_catalog_endpoints_return_paginated_resources_with_absolute_images(): void
    {
        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonStructure(['data' => [['id', 'name', 'slug', 'products_count']]]);

        $res = $this->getJson('/api/v1/products?per_page=5&sort=price_asc')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [['id', 'name', 'price', 'effective_price', 'stock', 'in_stock', 'image', 'category']],
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
                'links',
            ]);

        $this->assertCount(5, $res->json('data'));
        $this->assertStringStartsWith('http', $res->json('data.0.image'));
        $prices = array_column($res->json('data'), 'effective_price');
        $sorted = $prices;
        sort($sorted);
        $this->assertSame($sorted, $prices);

        $id = $res->json('data.0.id');
        $this->getJson("/api/v1/products/{$id}")
            ->assertOk()
            ->assertJsonPath('data.id', $id)
            ->assertJsonStructure(['data' => ['composition'], 'related']);

        Bouquet::whereKey($id)->update(['active' => false]);
        $this->getJson("/api/v1/products/{$id}")->assertNotFound();

        $this->getJson('/api/v1/products?sort=bogus')->assertUnprocessable();

        $post = $this->getJson('/api/v1/posts')->assertOk()->json('data.0');
        $this->getJson("/api/v1/posts/{$post['slug']}")->assertOk()->assertJsonPath('data.slug', $post['slug']);
    }

    public function test_register_login_me_and_logout_with_bearer_token(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $token = $this->postJson('/api/v1/auth/register', [
            'name' => 'Trần Thị B',
            'email' => 'b@example.com',
            'phone' => '0912345678',
            'password' => 'secret12',
            'password_confirmation' => 'secret12',
        ])->assertCreated()->assertJsonPath('data.email', 'b@example.com')->json('token');

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.name', 'Trần Thị B');

        $this->postJson('/api/v1/auth/login', ['email' => 'b@example.com', 'password' => 'wrong'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $login = $this->postJson('/api/v1/auth/login', ['email' => 'b@example.com', 'password' => 'secret12'])
            ->assertOk()
            ->json('token');

        $this->withToken($login)->putJson('/api/v1/me', ['name' => 'Trần B', 'phone' => '0912345678', 'address' => 'Hà Nội'])
            ->assertOk()
            ->assertJsonPath('data.address', 'Hà Nội');

        $this->withToken($login)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 1); // only the register token is left
    }

    public function test_login_is_not_blocked_by_other_api_calls_but_has_its_own_limit(): void
    {
        for ($i = 0; $i < 15; $i++) {
            $this->getJson('/api/v1/categories')->assertOk();
        }

        $credentials = ['email' => 'khachhang@tungflower.vn', 'password' => 'Member@123'];
        $this->postJson('/api/v1/auth/login', $credentials)->assertOk();

        for ($i = 0; $i < 9; $i++) {
            $this->postJson('/api/v1/auth/login', $credentials);
        }
        $this->postJson('/api/v1/auth/login', $credentials)->assertTooManyRequests();
    }

    public function test_locked_account_cannot_log_in_or_use_its_token(): void
    {
        $user = User::where('email', 'khachhang@tungflower.vn')->firstOrFail();
        $token = $user->createToken('test')->plainTextToken;
        $user->update(['status' => 'locked']);

        $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'Member@123'])->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/orders')->assertForbidden();
    }

    public function test_guest_can_place_order_and_stock_is_deducted(): void
    {
        $product = $this->inStockProduct();

        $res = $this->postJson('/api/v1/orders', $this->orderPayload($product, 3))
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.items.0.quantity', 3)
            ->assertJsonPath('data.total', $product->effectivePrice() * 3);

        $this->assertNull(Order::where('code', $res->json('data.code'))->value('user_id'));
        $this->assertSame(7, $product->fresh()->stock);

        $this->postJson('/api/v1/orders', $this->orderPayload($product, 50))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('cart');

        $this->postJson('/api/v1/orders', ['items' => []])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items', 'customer_name', 'customer_phone', 'address', 'payment_method']);
    }

    public function test_member_orders_promo_listing_detail_and_cancel(): void
    {
        $product = $this->inStockProduct();
        $product->update(['price' => 600000, 'sale_price' => null]);
        $token = User::where('email', 'khachhang@tungflower.vn')->firstOrFail()->createToken('test')->plainTextToken;

        $this->postJson('/api/v1/promotions/check', ['code' => 'CHAOHE10', 'subtotal' => 1200000])
            ->assertOk()
            ->assertJsonPath('data.discount_amount', 120000);
        $this->postJson('/api/v1/promotions/check', ['code' => 'KHONGCO', 'subtotal' => 1200000])->assertUnprocessable();

        $code = $this->withToken($token)
            ->postJson('/api/v1/orders', $this->orderPayload($product, 2) + ['promo_code' => 'CHAOHE10'])
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 120000)
            ->assertJsonPath('data.total', 1080000)
            ->json('data.code');

        $this->assertSame(8, $product->fresh()->stock);

        $this->withToken($token)->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonPath('data.0.code', $code)
            ->assertJsonPath('data.0.items_count', 1);

        $this->withToken($token)->getJson("/api/v1/orders/{$code}")
            ->assertOk()
            ->assertJsonPath('data.can_cancel', true)
            ->assertJsonCount(1, 'data.histories');

        // Another member cannot see it.
        $other = User::where('email', 'quangduc@tungflower.vn')->firstOrFail()->createToken('t')->plainTextToken;
        $this->app['auth']->forgetGuards(); // the test app otherwise keeps the first resolved user
        $this->withToken($other)->getJson("/api/v1/orders/{$code}")->assertNotFound();
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->postJson("/api/v1/orders/{$code}/cancel", ['reason' => 'Đổi ý'])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled')
            ->assertJsonPath('data.can_cancel', false);

        $this->assertSame(10, $product->fresh()->stock);

        $this->withToken($token)->postJson("/api/v1/orders/{$code}/cancel")->assertUnprocessable();
    }
}
