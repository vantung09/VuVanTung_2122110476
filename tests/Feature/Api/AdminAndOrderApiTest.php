<?php

namespace Tests\Feature\Api;

use App\Models\Bouquet;
use App\Models\Order;
use App\Models\Promotion;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Bảo vệ CRUD bằng token quản trị (User P3), đặt hàng (P4 Video2),
 * tra cứu đơn, đơn hàng quản trị và hóa đơn PDF (P4 Video3).
 */
class AdminAndOrderApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function adminToken(): string
    {
        return $this->postJson('/api/v1/admin/login', [
            'email' => 'admin@tungflower.vn',
            'password' => 'Admin@123',
        ])->assertOk()->json('token');
    }

    private function memberToken(): string
    {
        return User::where('email', 'khachhang@tungflower.vn')->firstOrFail()->createToken('test')->plainTextToken;
    }

    private function product(int $stock = 10, int $price = 600000): Bouquet
    {
        $product = Bouquet::where('active', true)->firstOrFail();
        $product->update(['stock' => $stock, 'price' => $price, 'sale_price' => null]);

        return $product->fresh();
    }

    private function payload(Bouquet $product, int $qty = 1): array
    {
        return [
            'items' => [['product_id' => $product->id, 'quantity' => $qty]],
            'customer_name' => 'Nguyễn Văn An',
            'customer_phone' => '0901234567',
            'address' => '12 Phan Đình Phùng, Ba Đình, Hà Nội',
            'payment_method' => 'cod',
        ];
    }

    /** Mỗi request trong test dùng đúng token được gửi, không giữ người dùng của request trước. */
    private function as(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token);
    }

    public function test_admin_token_login_me_register_and_logout(): void
    {
        $admin = $this->adminToken();

        // Tài khoản thành viên không có trong nhóm quản trị -> 401.
        $this->postJson('/api/v1/admin/login', ['email' => 'khachhang@tungflower.vn', 'password' => 'Member@123'])
            ->assertUnauthorized();

        $this->as($admin)->getJson('/api/v1/admin/me')->assertOk()->assertJsonPath('data.role', 'admin');

        // Token thành viên hợp lệ (qua auth:sanctum) nhưng không phải quản trị -> 403.
        $this->as($this->memberToken())->getJson('/api/v1/admin/me')->assertForbidden();
        $this->app['auth']->forgetGuards();
        $this->withoutToken()->getJson('/api/v1/admin/me')->assertUnauthorized();

        $editor = [
            'name' => 'Biên tập viên', 'email' => 'editor1@tungflower.vn',
            'password' => 'Editor@123', 'password_confirmation' => 'Editor@123', 'role' => 'editor',
        ];
        $this->as($admin)->postJson('/api/v1/admin/register', $editor)
            ->assertCreated()
            ->assertJsonPath('data.role', 'editor')
            ->assertJsonMissingPath('token');

        $this->as($admin)->postJson('/api/v1/admin/register', $editor)
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Email đã được dùng cho tài khoản khác.');

        $this->as($admin)->postJson('/api/v1/admin/register', ['role' => 'boss'] + $editor)
            ->assertUnprocessable()
            ->assertJsonPath('errors.role.0', 'Vai trò chỉ nhận: admin, editor, sale.');

        // Editor đăng nhập được, quản lý được danh mục, nhưng không được tạo tài khoản quản trị.
        $editorToken = $this->postJson('/api/v1/admin/login', ['email' => 'editor1@tungflower.vn', 'password' => 'Editor@123'])
            ->assertOk()->json('token');
        $this->as($editorToken)->postJson('/api/v1/categories', ['name' => 'Hoa để bàn'])->assertCreated();
        $this->as($editorToken)->postJson('/api/v1/admin/register', ['email' => 'sale1@tungflower.vn'] + $editor)
            ->assertForbidden();

        $this->as($admin)->postJson('/api/v1/admin/logout')->assertOk();
        $this->as($admin)->getJson('/api/v1/admin/me')->assertUnauthorized();

        // Tài khoản bị khóa: token cũ vẫn còn nhưng bị chặn ở mọi request.
        User::where('email', 'editor1@tungflower.vn')->update(['status' => 'locked']);
        $this->as($editorToken)->getJson('/api/v1/admin/me')->assertForbidden();
        $this->postJson('/api/v1/admin/login', ['email' => 'editor1@tungflower.vn', 'password' => 'Editor@123'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Tài khoản đã bị khóa.');
    }

    public function test_checkout_request_server_totals_and_order_limit(): void
    {
        $product = $this->product(stock: 15, price: 600000);

        $this->postJson('/api/v1/orders', ['payment_method' => 'visa'] + array_diff_key($this->payload($product), ['customer_phone' => 1]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_phone', 'payment_method']);

        // Client gửi total/status/discount cũng bị bỏ qua: tiền do server tính.
        $res = $this->postJson('/api/v1/orders', $this->payload($product, 2) + [
            'promo_code' => ' chaohe10 ', 'total' => 1, 'status' => 'completed', 'discount_amount' => 999999,
        ])->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.subtotal', 1200000)
            ->assertJsonPath('data.discount_amount', 120000)
            ->assertJsonPath('data.total', 1080000)
            ->assertJsonPath('data.payment_method_label', 'Thanh toán khi nhận hàng')
            ->assertJsonPath('data.payment_status', 0);

        $this->assertSame(13, $product->fresh()->stock);
        $this->assertSame(1, Promotion::where('code', 'CHAOHE10')->value('used_count'));
        $this->assertSame(1, Order::where('code', $res->json('data.code'))->firstOrFail()->histories()->count());

        // Mỗi IP đặt tối đa 10 đơn/phút (2 request ở trên đã được tính).
        for ($i = 0; $i < 8; $i++) {
            $this->postJson('/api/v1/orders', $this->payload($product))->assertCreated();
        }
        $this->postJson('/api/v1/orders', $this->payload($product))->assertStatus(429);
    }

    public function test_guest_lookup_member_cancel_and_invoice(): void
    {
        $product = $this->product();
        $member = $this->memberToken();

        $code = $this->as($member)->postJson('/api/v1/orders', $this->payload($product, 2))->assertCreated()->json('data.code');

        $this->getJson('/api/v1/orders/lookup?order_code='.strtolower($code).'&phone=0901234567')
            ->assertOk()->assertJsonPath('data.code', $code);
        $this->getJson('/api/v1/orders/lookup?order_code='.$code.'&phone=0999999999')->assertNotFound();
        $this->getJson('/api/v1/orders/lookup')->assertUnprocessable()->assertJsonValidationErrors(['order_code', 'phone']);

        $this->as($member)->getJson('/api/v1/orders')->assertOk()->assertJsonPath('data.0.items_count', 1);
        // Token quản trị không xem được "đơn hàng của tôi".
        $this->as($this->adminToken())->getJson('/api/v1/orders')->assertForbidden();

        $pdf = $this->as($member)->get('/api/v1/orders/'.$code.'/invoice')->assertOk();
        $this->assertSame('application/pdf', $pdf->headers->get('Content-Type'));
        $this->assertStringContainsString('HoaDon_'.$code.'.pdf', (string) $pdf->headers->get('Content-Disposition'));
        $this->assertStringStartsWith('%PDF', $pdf->getContent());

        $this->as($member)->patchJson('/api/v1/orders/'.$code.'/cancel', ['reason' => 'Đặt nhầm'])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled')
            ->assertJsonPath('data.can_cancel', false)
            ->assertJsonPath('data.histories.1.note', 'Khách hủy đơn: Đặt nhầm');
        $this->assertSame(10, $product->fresh()->stock);

        $this->as($member)->patchJson('/api/v1/orders/'.$code.'/cancel')->assertUnprocessable();
    }

    public function test_admin_manages_order_status_flow_cancel_and_invoice(): void
    {
        $product = $this->product();
        $first = $this->postJson('/api/v1/orders', $this->payload($product, 1))->assertCreated()->json('data');
        $second = $this->postJson('/api/v1/orders', $this->payload($product, 3))->assertCreated()->json('data');
        $admin = $this->adminToken();

        $this->as($admin)->getJson('/api/v1/admin/orders?status=pending&keyword='.$first['code'])
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.code', $first['code']);

        $this->as($admin)->getJson('/api/v1/admin/orders/999999')->assertNotFound();

        // Không nhảy cóc: Chờ xác nhận -> Hoàn tất bị chặn.
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$first['id'].'/status', ['status' => 'completed'])
            ->assertUnprocessable();

        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$first['id'].'/status', ['status' => 'confirmed', 'note' => 'Đã gọi xác nhận'])
            ->assertOk()
            ->assertJsonPath('data.status_label', 'Đã xác nhận')
            ->assertJsonPath('data.histories.1.note', 'Đã gọi xác nhận')
            ->assertJsonPath('data.histories.1.changed_by', 'Quản trị viên Tùng Flower');

        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$first['id'].'/status', ['status' => 'shipping'])->assertOk();
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$first['id'].'/status', ['status' => 'completed'])
            ->assertOk()
            ->assertJsonPath('data.payment_status', 1)
            ->assertJsonPath('data.payment_status_label', 'Đã thanh toán');

        // Hủy đơn của admin: thiếu lý do -> 422; có lý do -> 200 và hoàn kho.
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$second['id'].'/cancel')->assertUnprocessable()
            ->assertJsonValidationErrors('note');
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$second['id'].'/cancel', ['note' => 'Khách không nghe máy'])
            ->assertOk()->assertJsonPath('data.status', 'cancelled');
        $this->assertSame(9, $product->fresh()->stock);

        // Đơn đã hủy không mở lại được; đơn hoàn tất không hủy được.
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$second['id'].'/status', ['status' => 'confirmed'])->assertUnprocessable();
        $this->as($admin)->patchJson('/api/v1/admin/orders/'.$first['id'].'/cancel', ['note' => 'x'])->assertUnprocessable();

        $pdf = $this->as($admin)->get('/api/v1/admin/orders/'.$first['id'].'/invoice')->assertOk();
        $this->assertSame('application/pdf', $pdf->headers->get('Content-Type'));

        // Thành viên không vào được API đơn hàng quản trị.
        $this->as($this->memberToken())->getJson('/api/v1/admin/orders')->assertForbidden();
    }
}
