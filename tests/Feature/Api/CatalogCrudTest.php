<?php

namespace Tests\Feature\Api;

use App\Models\Bouquet;
use App\Models\Brand;
use App\Models\Category;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * BTVN: CRUD 3 bảng categories, brands, products qua REST API /api/v1.
 */
class CatalogCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function actingAsAdmin(): void
    {
        Sanctum::actingAs(User::where('email', 'admin@tungflower.vn')->firstOrFail());
    }

    private function actingAsMember(): void
    {
        Sanctum::actingAs(User::where('email', 'khachhang@tungflower.vn')->firstOrFail());
    }

    public function test_category_crud(): void
    {
        $this->actingAsAdmin();

        // Thêm mới: slug tự tạo từ tên
        $id = $this->postJson('/api/v1/categories', ['name' => 'Hoa Sinh Nhật', 'description' => 'Bó hoa tặng sinh nhật'])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'hoa-sinh-nhat')
            ->assertJsonPath('data.active', true)
            ->assertJsonPath('message', 'Đã thêm danh mục "Hoa Sinh Nhật".')
            ->json('data.id');

        // Trùng tên: slug được đánh số
        $this->postJson('/api/v1/categories', ['name' => 'Hoa Sinh Nhật'])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'hoa-sinh-nhat-2');

        // Danh sách & chi tiết
        $this->getJson('/api/v1/categories?search=Sinh Nhật')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson("/api/v1/categories/{$id}")->assertOk()->assertJsonPath('data.name', 'Hoa Sinh Nhật');
        $this->getJson('/api/v1/categories/slug/hoa-sinh-nhat')->assertOk()->assertJsonPath('data.id', $id);

        // Sửa (PUT) và sửa một phần (PATCH)
        $this->putJson("/api/v1/categories/{$id}", ['name' => 'Hoa Sinh Nhật Cao Cấp', 'slug' => 'Hoa Sinh Nhat Cao Cap', 'sort' => 3])
            ->assertOk()
            ->assertJsonPath('data.slug', 'hoa-sinh-nhat-cao-cap')
            ->assertJsonPath('data.sort', 3);
        $this->patchJson("/api/v1/categories/{$id}", ['active' => false])
            ->assertOk()
            ->assertJsonPath('data.active', false)
            ->assertJsonPath('data.name', 'Hoa Sinh Nhật Cao Cấp');

        // Xóa
        $this->deleteJson("/api/v1/categories/{$id}")->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $id]);
        $this->getJson("/api/v1/categories/{$id}")->assertNotFound()->assertJsonPath('message', 'Không tìm thấy dữ liệu yêu cầu.');
    }

    public function test_brand_crud(): void
    {
        $this->actingAsAdmin();

        $id = $this->postJson('/api/v1/brands', ['name' => 'Vườn Hoa Đà Lạt', 'origin' => 'Lâm Đồng'])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'vuon-hoa-da-lat')
            ->assertJsonPath('data.origin', 'Lâm Đồng')
            ->json('data.id');

        $this->getJson('/api/v1/brands?search=Lâm Đồng')->assertOk()->assertJsonPath('data.0.id', $id);
        $this->getJson('/api/v1/brands/slug/vuon-hoa-da-lat')->assertOk()->assertJsonPath('data.id', $id);

        $this->putJson("/api/v1/brands/{$id}", ['name' => 'Vườn Hoa Đà Lạt Xanh', 'origin' => 'Đà Lạt'])
            ->assertOk()
            ->assertJsonPath('data.origin', 'Đà Lạt')
            ->assertJsonPath('data.slug', 'vuon-hoa-da-lat'); // slug giữ nguyên khi chỉ đổi tên
        $this->patchJson("/api/v1/brands/{$id}", ['sort' => 9])->assertOk()->assertJsonPath('data.sort', 9);

        $this->deleteJson("/api/v1/brands/{$id}")->assertOk();
        $this->assertDatabaseMissing('brands', ['id' => $id]);
    }

    public function test_product_crud(): void
    {
        $this->actingAsAdmin();
        $category = Category::firstOrFail();
        $brand = Brand::firstOrFail();

        $res = $this->postJson('/api/v1/products', [
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'name' => 'Bó Hồng Đỏ 20 Bông',
            'flowers' => 'Hồng đỏ Đà Lạt · Baby trắng',
            'description' => 'Bó hồng đỏ tặng người thương.',
            'price' => 650000,
            'sale_price' => 590000,
            'stock' => 15,
            'image' => '/assets/img/b08-red-rose.webp',
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'bo-hong-do-20-bong')
            ->assertJsonPath('data.effective_price', 590000)
            ->assertJsonPath('data.category.id', $category->id)
            ->assertJsonPath('data.brand.id', $brand->id);

        $id = $res->json('data.id');
        $this->assertStringStartsWith('TF-', $res->json('data.sku'));

        $this->getJson("/api/v1/products/{$id}")->assertOk()->assertJsonPath('data.name', 'Bó Hồng Đỏ 20 Bông');
        $this->getJson('/api/v1/products/slug/bo-hong-do-20-bong')->assertOk()->assertJsonPath('data.id', $id);
        $this->getJson("/api/v1/products?category_id={$category->id}&search=Hồng Đỏ 20")
            ->assertOk()
            ->assertJsonPath('data.0.id', $id);

        // PUT nhiều trường
        $this->putJson("/api/v1/products/{$id}", ['name' => 'Bó Hồng Đỏ 30 Bông', 'price' => 890000, 'sale_price' => null, 'stock' => 8])
            ->assertOk()
            ->assertJsonPath('data.name', 'Bó Hồng Đỏ 30 Bông')
            ->assertJsonPath('data.effective_price', 890000)
            ->assertJsonPath('data.stock', 8);

        // PATCH: giá khuyến mãi được so với giá gốc đang lưu
        $this->patchJson("/api/v1/products/{$id}", ['sale_price' => 990000])
            ->assertUnprocessable()
            ->assertJsonPath('errors.sale_price.0', 'Giá khuyến mãi phải nhỏ hơn giá gốc.');
        $this->patchJson("/api/v1/products/{$id}", ['sale_price' => 800000])
            ->assertOk()
            ->assertJsonPath('data.effective_price', 800000);

        // Ẩn sản phẩm: khách không thấy, admin vẫn thấy
        $this->patchJson("/api/v1/products/{$id}", ['active' => false])->assertOk();
        $this->getJson("/api/v1/products/{$id}")->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => ''])->getJson("/api/v1/products/{$id}")->assertNotFound();
        $this->actingAsAdmin();

        $this->deleteJson("/api/v1/products/{$id}")->assertOk()->assertJsonPath('message', 'Đã xóa sản phẩm "Bó Hồng Đỏ 30 Bông".');
        $this->assertDatabaseMissing('bouquets', ['id' => $id]);
    }

    public function test_form_requests_return_vietnamese_validation_errors(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/categories', [])
            ->assertUnprocessable()
            ->assertJsonPath('errors.name.0', 'Tên danh mục không được để trống.');

        $existing = Category::firstOrFail();
        $this->postJson('/api/v1/categories', ['name' => 'Bất kỳ', 'slug' => $existing->slug])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('slug');

        $this->postJson('/api/v1/brands', ['name' => ''])
            ->assertUnprocessable()
            ->assertJsonPath('errors.name.0', 'Tên thương hiệu / nguồn hoa không được để trống.');

        $this->postJson('/api/v1/products', [
            'category_id' => 99999,
            'name' => 'Bó lỗi',
            'price' => 100,
            'sale_price' => 500,
            'image' => 'khong-hop-le.jpg',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id', 'brand_id', 'flowers', 'price', 'sale_price', 'stock', 'image'])
            ->assertJsonPath('errors.category_id.0', 'Danh mục không tồn tại.')
            ->assertJsonPath('errors.image.0', 'Ảnh phải là đường dẫn bắt đầu bằng / hoặc link http(s)://.');
    }

    public function test_cannot_delete_category_or_brand_that_still_has_products(): void
    {
        $this->actingAsAdmin();
        $product = Bouquet::whereNotNull('category_id')->whereNotNull('brand_id')->firstOrFail();

        $this->deleteJson("/api/v1/categories/{$product->category_id}")->assertUnprocessable();
        $this->deleteJson("/api/v1/brands/{$product->brand_id}")->assertUnprocessable();
        $this->assertDatabaseHas('categories', ['id' => $product->category_id]);
        $this->assertDatabaseHas('brands', ['id' => $product->brand_id]);
    }

    public function test_writes_need_an_admin_token_but_reads_are_public(): void
    {
        $category = Category::where('active', true)->firstOrFail();

        $this->getJson('/api/v1/categories')->assertOk();
        $this->getJson('/api/v1/brands')->assertOk();
        $this->getJson('/api/v1/products')->assertOk();

        $this->postJson('/api/v1/categories', ['name' => 'X'])->assertUnauthorized();
        $this->putJson("/api/v1/categories/{$category->id}", ['name' => 'X'])->assertUnauthorized();
        $this->deleteJson("/api/v1/categories/{$category->id}")->assertUnauthorized();
        $this->postJson('/api/v1/brands', ['name' => 'X'])->assertUnauthorized();
        $this->postJson('/api/v1/products', ['name' => 'X'])->assertUnauthorized();

        $this->actingAsMember();
        $this->postJson('/api/v1/categories', ['name' => 'X'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Bạn không có quyền thực hiện thao tác này.');
        $this->deleteJson('/api/v1/products/'.Bouquet::firstOrFail()->id)->assertForbidden();
        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => $category->name]);
    }
}
