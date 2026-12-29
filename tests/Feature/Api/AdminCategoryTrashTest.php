<?php

namespace Tests\Feature\Api;

use App\Models\Bouquet;
use App\Models\Category;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Bài P3, mục 7: /admin/categories cần token quản trị, có xóa mềm,
 * xem mục đã xóa, khôi phục và xóa vĩnh viễn.
 */
class AdminCategoryTrashTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/admin/categories';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_admin_categories_need_a_staff_token(): void
    {
        $id = $this->category()->id;
        $calls = [
            ['GET', self::URL], ['GET', self::URL.'/trashed'], ['DELETE', self::URL."/{$id}"],
            ['PATCH', self::URL."/{$id}/restore"], ['DELETE', self::URL."/{$id}/force"],
        ];

        foreach ($calls as [$method, $url]) {
            $this->json($method, $url)->assertUnauthorized();
        }
        $this->actingAsRole('member');
        foreach ($calls as [$method, $url]) {
            $this->json($method, $url)->assertForbidden();
        }
        $this->assertNotSoftDeleted('categories', ['id' => $id]);
    }

    public function test_every_staff_role_lists_hidden_categories(): void
    {
        $hidden = $this->category(['active' => false]);

        foreach (['admin', 'editor', 'sale'] as $role) {
            $this->actingAsRole($role);
            $ids = $this->getJson(self::URL)->assertOk()->assertJsonStructure(['data', 'links', 'meta'])->json('data.*.id');
            $this->assertContains($hidden->id, $ids, $role);
        }
    }

    public function test_deleted_category_moves_to_trash_and_can_be_restored(): void
    {
        $category = $this->category();
        $this->actingAsRole('admin');

        $this->deleteJson(self::URL."/{$category->id}")->assertOk();
        $this->assertSoftDeleted('categories', ['id' => $category->id]);
        $this->getJson("/api/v1/categories/{$category->id}")->assertNotFound();
        $this->assertNotContains($category->id, $this->getJson(self::URL)->json('data.*.id'));

        $trashed = $this->getJson(self::URL.'/trashed')->assertOk()->assertJsonPath('data.0.id', $category->id);
        $this->assertNotNull($trashed->json('data.0.deleted_at'));

        $this->patchJson(self::URL."/{$category->id}/restore")->assertOk()->assertJsonPath('data.id', $category->id);
        $this->assertNotSoftDeleted('categories', ['id' => $category->id]);
        $this->getJson(self::URL.'/trashed')->assertJsonCount(0, 'data');
    }

    public function test_force_delete_removes_only_trashed_categories(): void
    {
        $category = $this->category();
        $this->actingAsRole('admin');

        $this->deleteJson(self::URL."/{$category->id}/force")->assertNotFound();
        $this->patchJson(self::URL."/{$category->id}/restore")->assertNotFound();

        $category->delete();
        $this->deleteJson(self::URL."/{$category->id}/force")->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_new_category_with_the_name_of_a_trashed_one_gets_another_slug(): void
    {
        $this->category(['name' => 'Hoa Để Bàn', 'slug' => 'hoa-de-ban'])->delete();
        $this->actingAsRole('admin');

        $this->postJson(self::URL, ['name' => 'Hoa Để Bàn'])->assertCreated()->assertJsonPath('data.slug', 'hoa-de-ban-2');

        // Trang quản trị web (session) dùng hàm tạo slug riêng.
        $this->actingAs(User::where('role', 'admin')->firstOrFail());
        $this->postJson('/api/admin/categories', ['name' => 'Hoa Để Bàn'])
            ->assertCreated()->assertJsonPath('data.slug', 'hoa-de-ban-3');
    }

    public function test_products_cannot_be_moved_to_a_trashed_category(): void
    {
        $trashed = $this->category();
        $trashed->delete();
        $product = Bouquet::firstOrFail();
        $this->actingAsRole('admin');

        $this->patchJson("/api/v1/products/{$product->id}", ['category_id' => $trashed->id])
            ->assertOnlyJsonValidationErrors('category_id');
        $this->postJson('/api/v1/products', ['category_id' => $trashed->id])
            ->assertJsonPath('errors.category_id.0', 'Danh mục không tồn tại.');

        $this->actingAs(User::where('role', 'admin')->firstOrFail());
        $this->postJson('/api/admin/products', ['category_id' => $trashed->id])
            ->assertJsonValidationErrors('category_id');
    }

    public function test_seeding_again_brings_back_a_trashed_sample_category(): void
    {
        $slug = 'hoa-theo-mua-ha-noi';
        Category::where('slug', $slug)->firstOrFail()->delete();

        $this->seed(DatabaseSeeder::class);

        $this->assertNotSoftDeleted('categories', ['slug' => $slug]);
    }

    public function test_staff_login_records_last_login(): void
    {
        $this->freezeSecond();
        $login = ['email' => 'admin@tungflower.vn', 'password' => 'Admin@123'];

        $this->postJson('/api/v1/admin/login', ['password' => 'sai-mat-khau'] + $login)->assertUnauthorized();
        $this->assertNull($this->admin()->last_login);

        $this->postJson('/api/v1/admin/login', $login)
            ->assertOk()
            ->assertJsonPath('data.last_login', now()->toIso8601String());
        $this->assertEquals(now(), $this->admin()->last_login);

        $this->travel(1)->hours();
        $this->postJson('/api/admin/login', $login)->assertOk();
        $this->assertEquals(now(), $this->admin()->last_login);
    }

    private function admin(): User
    {
        return User::where('email', 'admin@tungflower.vn')->firstOrFail();
    }

    /** @param array<string, mixed> $attributes */
    private function category(array $attributes = []): Category
    {
        return Category::create($attributes + ['name' => 'Hoa Thử Nghiệm', 'slug' => 'hoa-thu-nghiem', 'active' => true]);
    }

    private function actingAsRole(string $role): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => $role, 'status' => 'active']));
    }
}
