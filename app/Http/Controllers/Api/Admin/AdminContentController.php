<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Menu;
use App\Models\Page;
use App\Models\Post;
use App\Models\PostCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminContentController extends Controller
{
    // ==================== POST CATEGORIES ====================

    public function postCategories(Request $request): JsonResponse
    {
        $q = PostCategory::withCount('posts');
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where('name', 'like', "%{$kw}%");
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderBy('sort')->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => $p->items(),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function storePostCategory(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:120',
            'slug' => 'nullable|string|max:140|unique:post_categories,slug',
            'description' => 'nullable|string|max:1000',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ], ['name.required' => 'Tên chủ đề bài viết không được để trống.']);

        $cat = PostCategory::create([
            'name' => $v['name'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(PostCategory::class, $v['name']),
            'description' => $v['description'] ?? null,
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        return response()->json(['message' => 'Đã thêm chủ đề bài viết.', 'data' => $cat], 201);
    }

    public function updatePostCategory(Request $request, PostCategory $postCategory): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:120',
            'slug' => ['nullable', 'string', 'max:140', Rule::unique('post_categories', 'slug')->ignore($postCategory->id)],
            'description' => 'nullable|string|max:1000',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ]);

        $postCategory->update([
            'name' => $v['name'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $postCategory->slug,
            'description' => $v['description'] ?? null,
            'sort' => (int) ($v['sort'] ?? $postCategory->sort),
            'active' => $v['active'] ?? $postCategory->active,
        ]);

        return response()->json(['message' => 'Đã cập nhật chủ đề bài viết.', 'data' => $postCategory]);
    }

    public function destroyPostCategory(PostCategory $postCategory): JsonResponse
    {
        $cnt = $postCategory->posts()->count();
        if ($cnt > 0) {
            return response()->json([
                'message' => "Không thể xóa chủ đề \"{$postCategory->name}\" vì đang chứa {$cnt} bài viết.",
            ], 422);
        }
        $postCategory->delete();

        return response()->json(['message' => 'Đã xóa chủ đề bài viết.']);
    }

    // ==================== POSTS ====================

    public function posts(Request $request): JsonResponse
    {
        $q = Post::with('category');
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->where('title', 'like', "%{$kw}%")->orWhere('excerpt', 'like', "%{$kw}%"));
        }
        if ($request->filled('post_category_id') && $request->query('post_category_id') !== 'all') {
            $q->where('post_category_id', (int) $request->query('post_category_id'));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => $p->items(),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
            'categories' => PostCategory::orderBy('sort')->get(['id', 'name']),
        ]);
    }

    public function storePost(Request $request): JsonResponse
    {
        $v = $request->validate([
            'post_category_id' => 'required|integer|exists:post_categories,id',
            'title' => 'required|string|max:180',
            'slug' => 'nullable|string|max:200|unique:posts,slug',
            'excerpt' => 'nullable|string|max:600',
            'content' => 'required|string',
            'thumbnail' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'author' => 'nullable|string|max:100',
            'active' => 'boolean',
        ], [
            'post_category_id.required' => 'Vui lòng chọn chủ đề bài viết.',
            'title.required' => 'Tiêu đề bài viết không được để trống.',
            'content.required' => 'Nội dung bài viết không được để trống.',
        ]);

        $post = Post::create([
            'post_category_id' => $v['post_category_id'],
            'title' => $v['title'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(Post::class, $v['title']),
            'excerpt' => $v['excerpt'] ?? null,
            'content' => $v['content'],
            'thumbnail' => $v['thumbnail'] ?? '/assets/img/p01-market.webp',
            'author' => $v['author'] ?? 'Nghệ nhân Tùng Flower',
            'active' => $v['active'] ?? true,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã đăng bài viết mới.', 'data' => $post], 201);
    }

    public function updatePost(Request $request, Post $post): JsonResponse
    {
        $v = $request->validate([
            'post_category_id' => 'required|integer|exists:post_categories,id',
            'title' => 'required|string|max:180',
            'slug' => ['nullable', 'string', 'max:200', Rule::unique('posts', 'slug')->ignore($post->id)],
            'excerpt' => 'nullable|string|max:600',
            'content' => 'required|string',
            'thumbnail' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'author' => 'nullable|string|max:100',
            'active' => 'boolean',
        ]);

        $post->update([
            'post_category_id' => $v['post_category_id'],
            'title' => $v['title'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $post->slug,
            'excerpt' => $v['excerpt'] ?? null,
            'content' => $v['content'],
            'thumbnail' => $v['thumbnail'] ?? $post->thumbnail,
            'author' => $v['author'] ?? $post->author,
            'active' => $v['active'] ?? $post->active,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã cập nhật bài viết.', 'data' => $post]);
    }

    public function destroyPost(Post $post): JsonResponse
    {
        $post->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã xóa bài viết.']);
    }

    // ==================== STATIC PAGES ====================

    public function pages(Request $request): JsonResponse
    {
        $q = Page::query();
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->where('title', 'like', "%{$kw}%")->orWhere('slug', 'like', "%{$kw}%"));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderBy('sort')->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => $p->items(),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function storePage(Request $request): JsonResponse
    {
        $v = $request->validate([
            'title' => 'required|string|max:160',
            'slug' => 'nullable|string|max:180|unique:pages,slug',
            'content' => 'required|string',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ], [
            'title.required' => 'Tiêu đề trang không được để trống.',
            'content.required' => 'Nội dung trang không được để trống.',
        ]);

        $page = Page::create([
            'title' => $v['title'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(Page::class, $v['title']),
            'content' => $v['content'],
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        return response()->json(['message' => 'Đã tạo trang đơn mới.', 'data' => $page], 201);
    }

    public function updatePage(Request $request, Page $page): JsonResponse
    {
        $v = $request->validate([
            'title' => 'required|string|max:160',
            'slug' => ['nullable', 'string', 'max:180', Rule::unique('pages', 'slug')->ignore($page->id)],
            'content' => 'required|string',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ]);

        $page->update([
            'title' => $v['title'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $page->slug,
            'content' => $v['content'],
            'sort' => (int) ($v['sort'] ?? $page->sort),
            'active' => $v['active'] ?? $page->active,
        ]);

        return response()->json(['message' => 'Đã cập nhật trang đơn.', 'data' => $page]);
    }

    public function destroyPage(Page $page): JsonResponse
    {
        $page->delete();

        return response()->json(['message' => 'Đã xóa trang đơn.']);
    }

    // ==================== MENUS ====================

    public function menus(Request $request): JsonResponse
    {
        $q = Menu::query();
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->where('name', 'like', "%{$kw}%")->orWhere('url', 'like', "%{$kw}%"));
        }
        if ($request->filled('position') && $request->query('position') !== 'all') {
            $q->where('position', $request->query('position'));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderBy('position')->orderBy('sort')->paginate(12);

        return response()->json([
            'data' => $p->items(),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function storeMenu(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:80',
            'url' => 'required|string|max:255',
            'position' => 'required|in:header,footer',
            'target' => 'nullable|in:_self,_blank',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ], [
            'name.required' => 'Tên mục menu không được để trống.',
            'url.required' => 'Đường dẫn liên kết không được để trống.',
        ]);

        $menu = Menu::create([
            'name' => $v['name'],
            'url' => $v['url'],
            'position' => $v['position'],
            'target' => $v['target'] ?? '_self',
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã thêm mục menu.', 'data' => $menu], 201);
    }

    public function updateMenu(Request $request, Menu $menu): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:80',
            'url' => 'required|string|max:255',
            'position' => 'required|in:header,footer',
            'target' => 'nullable|in:_self,_blank',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ]);

        $menu->update([
            'name' => $v['name'],
            'url' => $v['url'],
            'position' => $v['position'],
            'target' => $v['target'] ?? '_self',
            'sort' => (int) ($v['sort'] ?? $menu->sort),
            'active' => $v['active'] ?? $menu->active,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã cập nhật mục menu.', 'data' => $menu]);
    }

    public function destroyMenu(Menu $menu): JsonResponse
    {
        $menu->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã xóa mục menu.']);
    }

    // ==================== BANNERS ====================

    public function banners(Request $request): JsonResponse
    {
        $q = Banner::query();
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->where('title', 'like', "%{$kw}%")->orWhere('subtitle', 'like', "%{$kw}%"));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderBy('sort')->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => $p->items(),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function storeBanner(Request $request): JsonResponse
    {
        $v = $request->validate([
            'title' => 'required|string|max:140',
            'subtitle' => 'nullable|string|max:255',
            'image' => ['required', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'link_url' => 'nullable|string|max:255',
            'button_text' => 'nullable|string|max:60',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ], [
            'title.required' => 'Tiêu đề banner không được để trống.',
            'image.required' => 'Vui lòng chọn hình ảnh banner.',
        ]);

        $banner = Banner::create([
            'title' => $v['title'],
            'subtitle' => $v['subtitle'] ?? null,
            'image' => $v['image'],
            'link_url' => $v['link_url'] ?? '/cua-hang',
            'button_text' => $v['button_text'] ?? 'Khám phá ngay',
            'position' => 'hero',
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã thêm banner mới.', 'data' => $banner], 201);
    }

    public function updateBanner(Request $request, Banner $banner): JsonResponse
    {
        $v = $request->validate([
            'title' => 'required|string|max:140',
            'subtitle' => 'nullable|string|max:255',
            'image' => ['required', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'link_url' => 'nullable|string|max:255',
            'button_text' => 'nullable|string|max:60',
            'sort' => 'nullable|integer|min:0',
            'active' => 'boolean',
        ]);

        $banner->update([
            'title' => $v['title'],
            'subtitle' => $v['subtitle'] ?? null,
            'image' => $v['image'],
            'link_url' => $v['link_url'] ?? null,
            'button_text' => $v['button_text'] ?? null,
            'sort' => (int) ($v['sort'] ?? $banner->sort),
            'active' => $v['active'] ?? $banner->active,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã cập nhật banner.', 'data' => $banner]);
    }

    public function destroyBanner(Banner $banner): JsonResponse
    {
        $banner->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => 'Đã xóa banner.']);
    }

    /**
     * @param  class-string<Model>  $modelClass
     */
    private function uniqueSlug(string $modelClass, string $title): string
    {
        $base = Str::slug($title) ?: 'nd-'.strtolower(Str::random(5));
        $slug = $base;
        $i = 2;
        while ($modelClass::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
