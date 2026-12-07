<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Controller;
use App\Models\Bouquet;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Stem;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminCatalogController extends Controller
{
    // ==================== CATEGORIES ====================

    public function categories(Request $request): JsonResponse
    {
        $q = Category::withCount('bouquets');

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($sub) => $sub->where('name', 'like', "%{$kw}%")->orWhere('slug', 'like', "%{$kw}%"));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }

        $p = $q->orderBy('sort')->orderByDesc('id')->paginate((int) $request->query('per_page', 10));

        return response()->json([
            'data' => $p->items(),
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'total' => $p->total(),
            ],
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => 'nullable|string|max:120|unique:categories,slug',
            'description' => 'nullable|string|max:1000',
            'image' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'featured' => 'boolean',
            'sort' => 'nullable|integer|min:0|max:999',
            'active' => 'boolean',
        ], [
            'name.required' => 'Tên danh mục không được để trống.',
            'slug.unique' => 'Đường dẫn danh mục này đã tồn tại.',
        ]);

        $slug = ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(Category::class, $v['name']);
        $cat = Category::create([
            'name' => $v['name'],
            'slug' => $slug,
            'description' => $v['description'] ?? null,
            'image' => $v['image'] ?? '/assets/img/b01-rose-peony.webp',
            'featured' => $v['featured'] ?? false,
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã thêm danh mục "'.$cat->name.'" thành công.',
            'data' => $cat,
        ], 201);
    }

    public function updateCategory(Request $request, Category $category): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => ['nullable', 'string', 'max:120', Rule::unique('categories', 'slug')->ignore($category->id)],
            'description' => 'nullable|string|max:1000',
            'image' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'featured' => 'boolean',
            'sort' => 'nullable|integer|min:0|max:999',
            'active' => 'boolean',
        ]);

        $category->update([
            'name' => $v['name'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $category->slug,
            'description' => $v['description'] ?? null,
            'image' => $v['image'] ?? $category->image,
            'featured' => $v['featured'] ?? $category->featured,
            'sort' => (int) ($v['sort'] ?? $category->sort),
            'active' => $v['active'] ?? $category->active,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã cập nhật danh mục "'.$category->name.'".',
            'data' => $category,
        ]);
    }

    public function destroyCategory(Category $category): JsonResponse
    {
        $count = $category->bouquets()->count();
        if ($count > 0) {
            return response()->json([
                'message' => "Không thể xóa danh mục \"{$category->name}\" vì đang có {$count} sản phẩm thuộc danh mục này.",
            ], 422);
        }

        $name = $category->name;
        $category->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => "Đã xóa danh mục \"{$name}\"."]);
    }

    // ==================== BRANDS ====================

    public function brands(Request $request): JsonResponse
    {
        $q = Brand::withCount('bouquets');

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($sub) => $sub->where('name', 'like', "%{$kw}%")->orWhere('origin', 'like', "%{$kw}%"));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }

        $p = $q->orderBy('sort')->orderByDesc('id')->paginate((int) $request->query('per_page', 10));

        return response()->json([
            'data' => $p->items(),
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'total' => $p->total(),
            ],
        ]);
    }

    public function storeBrand(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => 'nullable|string|max:120|unique:brands,slug',
            'origin' => 'nullable|string|max:100',
            'description' => 'nullable|string|max:1000',
            'logo' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'sort' => 'nullable|integer|min:0|max:999',
            'active' => 'boolean',
        ], [
            'name.required' => 'Tên thương hiệu / nguồn hoa không được để trống.',
        ]);

        $slug = ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(Brand::class, $v['name']);
        $brand = Brand::create([
            'name' => $v['name'],
            'slug' => $slug,
            'origin' => $v['origin'] ?? null,
            'description' => $v['description'] ?? null,
            'logo' => $v['logo'] ?? null,
            'sort' => (int) ($v['sort'] ?? 0),
            'active' => $v['active'] ?? true,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã thêm thương hiệu "'.$brand->name.'" thành công.',
            'data' => $brand,
        ], 201);
    }

    public function updateBrand(Request $request, Brand $brand): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => ['nullable', 'string', 'max:120', Rule::unique('brands', 'slug')->ignore($brand->id)],
            'origin' => 'nullable|string|max:100',
            'description' => 'nullable|string|max:1000',
            'logo' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'sort' => 'nullable|integer|min:0|max:999',
            'active' => 'boolean',
        ]);

        $brand->update([
            'name' => $v['name'],
            'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $brand->slug,
            'origin' => $v['origin'] ?? null,
            'description' => $v['description'] ?? null,
            'logo' => $v['logo'] ?? $brand->logo,
            'sort' => (int) ($v['sort'] ?? $brand->sort),
            'active' => $v['active'] ?? $brand->active,
        ]);

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã cập nhật thương hiệu "'.$brand->name.'".',
            'data' => $brand,
        ]);
    }

    public function destroyBrand(Brand $brand): JsonResponse
    {
        $count = $brand->bouquets()->count();
        if ($count > 0) {
            return response()->json([
                'message' => "Không thể xóa thương hiệu \"{$brand->name}\" vì đang gắn với {$count} sản phẩm.",
            ], 422);
        }

        $name = $brand->name;
        $brand->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => "Đã xóa thương hiệu \"{$name}\"."]);
    }

    // ==================== PRODUCTS (BOUQUETS) ====================

    public function products(Request $request): JsonResponse
    {
        $q = Bouquet::with(['category', 'brand', 'stems']);

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($sub) => $sub->where('name', 'like', "%{$kw}%")
                ->orWhere('sku', 'like', "%{$kw}%")
                ->orWhere('flowers', 'like', "%{$kw}%"));
        }
        if ($request->filled('category_id') && $request->query('category_id') !== 'all') {
            $q->where('category_id', (int) $request->query('category_id'));
        }
        if ($request->filled('brand_id') && $request->query('brand_id') !== 'all') {
            $q->where('brand_id', (int) $request->query('brand_id'));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }

        $p = $q->orderByDesc('id')->paginate((int) $request->query('per_page', 10));

        return response()->json([
            'data' => collect($p->items())->map(fn (Bouquet $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'slug' => $b->slug,
                'sku' => $b->sku,
                'category_id' => $b->category_id,
                'category_name' => $b->category?->name,
                'brand_id' => $b->brand_id,
                'brand_name' => $b->brand?->name,
                'flowers' => $b->flowers,
                'description' => $b->description,
                'price' => $b->price,
                'sale_price' => $b->sale_price,
                'stock' => $b->stock,
                'sold_count' => $b->sold_count,
                'image' => $b->image,
                'image_url' => CatalogController::img($b->image, '/assets/img/b01-rose-peony.webp'),
                'on_rack' => $b->on_rack,
                'is_new' => $b->is_new,
                'active' => $b->active,
                'composition' => $this->presentComposition($b),
            ]),
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'total' => $p->total(),
            ],
            'options' => [
                'categories' => Category::orderBy('sort')->get(['id', 'name']),
                'brands' => Brand::orderBy('sort')->get(['id', 'name']),
                'stems' => Stem::orderBy('sort')->get()->map(fn (Stem $stem) => [
                    'id' => $stem->id,
                    'name' => $stem->name,
                    'price' => $stem->price,
                    'image' => CatalogController::img($stem->image, null),
                    'filler' => $stem->filler,
                ]),
            ],
        ]);
    }

    public function storeProduct(Request $request): JsonResponse
    {
        $v = $request->validate($this->productRules(), $this->productMessages());

        $slug = ! empty($v['slug']) ? Str::slug($v['slug']) : $this->uniqueSlug(Bouquet::class, $v['name']);
        $salePrice = ! empty($v['sale_price']) ? (int) $v['sale_price'] : null;
        $composition = $this->normalizeComposition($v['stems'] ?? []);

        $product = DB::transaction(function () use ($v, $slug, $salePrice, $composition): Bouquet {
            $product = Bouquet::create([
                'name' => $v['name'],
                'slug' => $slug,
                'sku' => ($v['sku'] ?? null) ?: 'TF-'.strtoupper(Str::random(6)),
                'category_id' => $v['category_id'],
                'brand_id' => $v['brand_id'],
                'flowers' => $this->flowersText($v['flowers'] ?? null, $composition),
                'description' => $v['description'] ?? null,
                'price' => (int) $v['price'],
                'sale_price' => $salePrice,
                'stock' => (int) $v['stock'],
                'image' => $v['image'],
                'on_rack' => $v['on_rack'] ?? false,
                'is_new' => $v['is_new'] ?? true,
                'active' => $v['active'] ?? true,
            ]);
            $product->stems()->sync($composition);

            return $product;
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã thêm sản phẩm "'.$product->name.'" thành công.',
            'data' => $product,
        ], 201);
    }

    public function updateProduct(Request $request, Bouquet $product): JsonResponse
    {
        $v = $request->validate($this->productRules($product), $this->productMessages());
        $composition = array_key_exists('stems', $v) ? $this->normalizeComposition($v['stems'] ?? []) : null;

        DB::transaction(function () use ($v, $product, $composition): void {
            $product->update([
                'name' => $v['name'],
                'slug' => ! empty($v['slug']) ? Str::slug($v['slug']) : $product->slug,
                'sku' => ($v['sku'] ?? null) ?: $product->sku,
                'category_id' => $v['category_id'],
                'brand_id' => $v['brand_id'],
                'flowers' => $composition === null && empty($v['flowers'])
                    ? $product->flowers
                    : $this->flowersText($v['flowers'] ?? null, $composition ?? []),
                'description' => $v['description'] ?? null,
                'price' => (int) $v['price'],
                'sale_price' => ! empty($v['sale_price']) ? (int) $v['sale_price'] : null,
                'stock' => (int) $v['stock'],
                'image' => $v['image'],
                'on_rack' => $v['on_rack'] ?? $product->on_rack,
                'is_new' => $v['is_new'] ?? $product->is_new,
                'active' => $v['active'] ?? $product->active,
            ]);
            if ($composition !== null) {
                $product->stems()->sync($composition);
            }
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã cập nhật sản phẩm "'.$product->name.'".',
            'data' => $product,
        ]);
    }

    public function destroyProduct(Bouquet $product): JsonResponse
    {
        if ($product->orderItems()->exists()) {
            return response()->json([
                'message' => "Không thể xóa sản phẩm \"{$product->name}\" vì đã phát sinh trong đơn hàng. Vui lòng chuyển sang trạng thái Ẩn.",
            ], 422);
        }

        if ($product->stockMovementItems()->exists()) {
            return response()->json([
                'message' => "Không thể xóa sản phẩm \"{$product->name}\" vì đã có lịch sử phiếu nhập/xuất kho. Vui lòng chuyển sang trạng thái Ẩn.",
            ], 422);
        }

        $name = $product->name;
        $product->delete();
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json(['message' => "Đã xóa sản phẩm \"{$name}\"."]);
    }

    /**
     * @return array<string, mixed>
     */
    private function productRules(?Bouquet $product = null): array
    {
        return [
            'name' => 'required|string|max:140',
            'slug' => ['nullable', 'string', 'max:150', Rule::unique('bouquets', 'slug')->ignore($product?->id)],
            'sku' => 'nullable|string|max:40',
            'category_id' => 'required|integer|exists:categories,id',
            'brand_id' => 'required|integer|exists:brands,id',
            'flowers' => 'nullable|required_without:stems|string|max:220',
            'stems' => 'nullable|array|max:40',
            'stems.*.id' => 'required|integer|distinct|exists:stems,id',
            'stems.*.qty' => 'required|integer|min:1|max:500',
            'description' => 'nullable|string|max:4000',
            'price' => 'required|integer|min:10000|max:100000000',
            'sale_price' => 'nullable|integer|min:0|lt:price',
            'stock' => 'required|integer|min:0|max:100000',
            'image' => ['required', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'on_rack' => 'boolean',
            'is_new' => 'boolean',
            'active' => 'boolean',
        ];
    }

    /**
     * @return array<string, string>
     */
    private function productMessages(): array
    {
        return [
            'name.required' => 'Tên sản phẩm không được để trống.',
            'category_id.required' => 'Vui lòng chọn danh mục.',
            'brand_id.required' => 'Vui lòng chọn thương hiệu / nguồn hoa.',
            'flowers.required_without' => 'Vui lòng chọn ít nhất một loại bông hoặc nhập thành phần hoa chính.',
            'stems.*.id.exists' => 'Có loại bông không còn tồn tại, vui lòng chọn lại.',
            'stems.*.id.distinct' => 'Mỗi loại bông chỉ được chọn một lần.',
            'stems.*.qty.min' => 'Số lượng mỗi loại bông phải từ 1 trở lên.',
            'price.required' => 'Vui lòng nhập giá bán.',
            'sale_price.lt' => 'Giá khuyến mãi phải nhỏ hơn giá gốc.',
            'image.required' => 'Vui lòng chọn hoặc tải lên hình ảnh sản phẩm.',
            'image.regex' => 'Ảnh phải là đường dẫn bắt đầu bằng / hoặc link http(s)://.',
            'image.max' => 'Link ảnh quá dài (tối đa 2048 ký tự).',
        ];
    }

    /**
     * Turn submitted rows into the pivot payload for stems()->sync().
     *
     * @param  array<int, array{id: int|string, qty: int|string}>  $rows
     * @return array<int, array{qty: int, sort: int}>
     */
    private function normalizeComposition(array $rows): array
    {
        $composition = [];
        foreach (array_values($rows) as $i => $row) {
            $composition[(int) $row['id']] = ['qty' => (int) $row['qty'], 'sort' => $i];
        }

        return $composition;
    }

    /**
     * Keep the typed summary when given, otherwise describe the composition, e.g. "10 Hồng đỏ Ecuador, 5 Baby trắng".
     *
     * @param  array<int, array{qty: int, sort: int}>  $composition
     */
    private function flowersText(?string $typed, array $composition): string
    {
        if ($typed !== null && trim($typed) !== '') {
            return trim($typed);
        }

        $names = Stem::whereIn('id', array_keys($composition))->pluck('name', 'id');

        return Str::limit(
            collect($composition)->map(fn (array $pivot, int $stemId) => $pivot['qty'].' '.$names[$stemId])->implode(', '),
            217,
        );
    }

    /**
     * @return list<array{id: int, name: string, image: ?string, price: int, qty: int, subtotal: int}>
     */
    private function presentComposition(Bouquet $bouquet): array
    {
        return array_map(
            fn (array $row) => ['image' => CatalogController::img($row['image'], null)] + $row,
            $bouquet->compositionRows(),
        );
    }

    /**
     * @param  class-string<Model>  $modelClass
     */
    private function uniqueSlug(string $modelClass, string $title): string
    {
        $base = Str::slug($title) ?: 'muc-'.strtolower(Str::random(5));
        $slug = $base;
        $i = 2;
        while ($modelClass::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
