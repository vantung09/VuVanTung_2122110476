<?php

namespace Tests\Feature;

use App\Models\Bouquet;
use App\Models\Order;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartSelectionCheckoutTest extends TestCase
{
    use RefreshDatabase;

    private const CUSTOMER = [
        'customer_name' => 'Lê Minh Thư',
        'customer_phone' => '0912345678',
        'address' => '18 Phan Đình Phùng, Ba Đình, Hà Nội',
        'payment_method' => 'cod',
    ];

    private Bouquet $first;

    private Bouquet $second;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);

        [$this->first, $this->second] = Bouquet::where('active', true)->where('stock', '>=', 5)->take(2)->get()->all();
        $this->postJson('/api/cart/items', ['bouquet_id' => $this->first->id, 'quantity' => 2])->assertOk();
        $this->postJson('/api/cart/items', ['bouquet_id' => $this->second->id, 'quantity' => 1])->assertOk();
    }

    public function test_checkout_orders_only_selected_items_and_keeps_the_rest_in_cart(): void
    {
        $this->postJson('/api/checkout', self::CUSTOMER + ['item_keys' => ['bq_'.$this->first->id]])
            ->assertCreated()
            ->assertJsonPath('subtotal', $this->first->effectivePrice() * 2)
            ->assertJsonPath('cart.total_qty', 1)
            ->assertJsonPath('cart.items.0.key', 'bq_'.$this->second->id);

        $this->assertSame([$this->first->id], Order::latest('id')->first()->orderItems->pluck('bouquet_id')->all());
        $this->assertSame($this->first->stock - 2, $this->first->fresh()->stock);
        $this->assertSame($this->second->stock, $this->second->fresh()->stock);
        $this->getJson('/api/cart')->assertJsonCount(1, 'items')->assertJsonPath('items.0.key', 'bq_'.$this->second->id);
    }

    public function test_checkout_without_a_selection_still_orders_the_whole_cart(): void
    {
        $this->postJson('/api/checkout', self::CUSTOMER)->assertCreated()->assertJsonCount(0, 'cart.items');

        $this->assertCount(2, Order::latest('id')->first()->orderItems);
        $this->getJson('/api/cart')->assertJsonCount(0, 'items');
    }

    public function test_checkout_rejects_an_empty_selection_or_an_item_not_in_the_cart(): void
    {
        $orders = Order::count();

        $this->postJson('/api/checkout', self::CUSTOMER + ['item_keys' => []])
            ->assertStatus(422)
            ->assertJsonPath('errors.item_keys.0', 'Vui lòng chọn ít nhất một sản phẩm để thanh toán.');
        $this->postJson('/api/checkout', self::CUSTOMER + ['item_keys' => ['bq_'.$this->first->id, 'bq_999999']])
            ->assertStatus(422)
            ->assertJsonValidationErrors('item_keys');

        $this->assertSame($orders, Order::count());
        $this->getJson('/api/cart')->assertJsonCount(2, 'items');
    }
}
