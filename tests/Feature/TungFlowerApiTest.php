<?php

namespace Tests\Feature;

use App\Models\Addon;
use App\Models\Bouquet;
use App\Models\Size;
use App\Models\Stem;
use App\Models\Wrap;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TungFlowerApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogSeeder::class);
    }

    public function test_home_view_renders_react_shell(): void
    {
        $res = $this->get('/');
        $res->assertOk();
        $res->assertSee('Tùng Flower');
        $res->assertSee('id="root"', false);
    }

    public function test_catalog_endpoint_returns_complete_assets(): void
    {
        $res = $this->getJson('/api/catalog');
        $res->assertOk()
            ->assertJsonCount(10, 'rack')
            ->assertJsonCount(6, 'occasions')
            ->assertJsonCount(14, 'stems')
            ->assertJsonCount(3, 'wraps')
            ->assertJsonCount(6, 'seasons')
            ->assertJsonCount(4, 'atelier');

        $data = $res->json();
        foreach ($data['rack'] as $item) {
            $cleanPath = strtok($item['image'], '?');
            $this->assertFileExists(public_path(ltrim($cleanPath, '/')));
        }
        foreach ($data['stems'] as $stem) {
            $cleanPath = strtok($stem['image'], '?');
            $this->assertFileExists(public_path(ltrim($cleanPath, '/')));
        }
        foreach ($data['wraps'] as $wrap) {
            $this->assertNotNull($wrap['back_image']);
            $this->assertNotNull($wrap['front_image']);
        }
    }

    public function test_bouquet_and_custom_orders_persist_and_compute_server_totals(): void
    {
        $bouquet = Bouquet::where('slug', 'b01-rose-peony')->firstOrFail();
        $size = Size::where('name', 'Vừa')->firstOrFail();
        $addon = Addon::firstOrFail();

        $res = $this->postJson('/api/orders', [
            'type' => 'bouquet',
            'bouquet_id' => $bouquet->id,
            'size_id' => $size->id,
            'addon_ids' => [$addon->id],
            'delivery_day' => 1,
            'delivery_slot' => '10:00 – 12:00',
            'card_message' => 'Chúc mừng sinh nhật người thương!',
            'customer_name' => 'Nguyễn Minh Tùng',
            'customer_phone' => '0912345678',
            'address' => '18 Phan Đình Phùng, Ba Đình, Hà Nội',
        ]);

        $res->assertCreated()->assertJsonStructure(['code', 'total', 'zalo', 'summary']);
        $code = $res->json('code');
        $expectedBase = (int) round($bouquet->price * $size->multiplier / 1000) * 1000;
        $this->assertSame($expectedBase + $addon->price, $res->json('total'));

        $this->getJson("/api/orders/{$code}")
            ->assertOk()
            ->assertJsonPath('code', $code)
            ->assertJsonPath('customer_name', 'Nguyễn Minh Tùng');

        // Custom bouquet order from Bouquet Builder
        $stemA = Stem::where('slug', 's02-rose-blush')->firstOrFail();
        $stemB = Stem::where('slug', 's14-eucalyptus')->firstOrFail();
        $wrap = Wrap::where('slug', 'kraft')->firstOrFail();

        $customRes = $this->postJson('/api/orders', [
            'type' => 'custom',
            'stems' => [
                ['id' => $stemA->id, 'qty' => 5],
                ['id' => $stemB->id, 'qty' => 3],
            ],
            'wrap_id' => $wrap->id,
            'addon_ids' => [],
            'delivery_day' => 2,
            'delivery_slot' => '14:00 – 16:00',
            'card_message' => 'Tặng em bó hoa anh tự chọn từng cành.',
            'customer_name' => 'Trần Thu Hà',
            'customer_phone' => '0987654321',
            'address' => '45 Trích Sài, Tây Hồ, Hà Nội',
        ]);

        $customRes->assertCreated();
        $this->assertSame(5 * $stemA->price + 3 * $stemB->price + $wrap->price, $customRes->json('total'));
    }
}
