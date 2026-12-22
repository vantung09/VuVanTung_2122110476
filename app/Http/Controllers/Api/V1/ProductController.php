<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\CatalogController as StorefrontCache;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProductRequest;
use App\Http\Requests\Api\V1\UpdateProductRequest;
use App\Http\Resources\V1\ProductResource;
use App\Models\Bouquet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;

/**
 * CRUD sản phẩm (bảng bouquets): GET công khai; POST / PUT / PATCH / DELETE cần token admin.
 * Khách chỉ thấy sản phẩm đang bán (active); admin có token thấy cả sản phẩm đang ẩn.
 */
class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'q' => 'nullable|string|max:100',
            'search' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:120',
            'category_id' => 'nullable|integer',
            'brand' => 'nullable|string|max:120',
            'brand_id' => 'nullable|integer',
            'sort' => 'nullable|in:newest,price_asc,price_desc,bestseller',
            'min_price' => 'nullable|integer|min:0',
            'max_price' => 'nullable|integer|min:0',
            'per_page' => 'nullable|integer|min:1|max:50',
        ]);

        $isAdmin = (bool) $request->user('sanctum')?->isAdmin();
        $filters = $request->query();
        $filters['q'] ??= $request->query('search');
        $filters['category'] ??= $request->query('category_id');
        $filters['brand'] ??= $request->query('brand_id');

        $products = Bouquet::with(['category', 'brand'])
            ->when(! $isAdmin, fn ($q) => $q->where('active', true))
            ->when($isAdmin && $request->has('active'), fn ($q) => $q->where('active', $request->boolean('active')))
            ->storefrontFilter($filters)
            ->paginate($request->integer('per_page', 12))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = Bouquet::create($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new ProductResource($product->refresh()->load(['category', 'brand'])))
            ->additional(['message' => "Đã thêm sản phẩm \"{$product->name}\"."])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, Bouquet $product): JsonResponse
    {
        if (! $product->active && ! $request->user('sanctum')?->isAdmin()) {
            return response()->json(['message' => 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.'], 404);
        }

        $related = Bouquet::with(['category', 'brand'])
            ->where('active', true)
            ->whereKeyNot($product->id)
            ->when($product->category_id, fn ($q) => $q->where('category_id', $product->category_id))
            ->orderByDesc('sold_count')
            ->take(6)
            ->get();

        return response()->json([
            'data' => new ProductResource($product->load(['category', 'brand', 'stems'])),
            'related' => ProductResource::collection($related),
        ]);
    }

    public function update(UpdateProductRequest $request, Bouquet $product): ProductResource
    {
        $product->update($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new ProductResource($product->fresh()->load(['category', 'brand'])))
            ->additional(['message' => "Đã cập nhật sản phẩm \"{$product->name}\"."]);
    }

    public function destroy(Bouquet $product): JsonResponse
    {
        if ($product->orderItems()->exists()) {
            return response()->json([
                'message' => "Không thể xóa sản phẩm \"{$product->name}\" vì đã phát sinh trong đơn hàng. Hãy sửa active = false để ẩn sản phẩm.",
            ], 422);
        }

        if ($product->stockMovementItems()->exists()) {
            return response()->json([
                'message' => "Không thể xóa sản phẩm \"{$product->name}\" vì đã có phiếu nhập/xuất kho. Hãy sửa active = false để ẩn sản phẩm.",
            ], 422);
        }

        $product->delete();
        Cache::forget(StorefrontCache::CACHE_KEY);

        return response()->json(['message' => "Đã xóa sản phẩm \"{$product->name}\"."]);
    }
}
