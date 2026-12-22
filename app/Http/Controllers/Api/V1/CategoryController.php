<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\CatalogController as StorefrontCache;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCategoryRequest;
use App\Http\Requests\Api\V1\UpdateCategoryRequest;
use App\Http\Resources\V1\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;

/**
 * CRUD danh mục: GET công khai; POST / PUT / PATCH / DELETE cần token admin.
 * Khách chỉ thấy danh mục đang bật (active); admin có token thấy tất cả.
 */
class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdmin = (bool) $request->user('sanctum')?->isAdmin();

        $query = Category::query()
            ->withCount(['bouquets' => fn ($q) => $isAdmin ? $q : $q->where('active', true)])
            ->when(! $isAdmin, fn ($q) => $q->where('active', true))
            ->orderBy('sort')
            ->orderBy('id');

        if ($search = trim((string) $request->input('search', $request->input('q', '')))) {
            $query->whereLike('name', "%{$search}%");
        }

        if ($isAdmin && $request->has('active')) {
            $query->where('active', $request->boolean('active'));
        }

        return CategoryResource::collection(
            $query->paginate(min(100, max(1, $request->integer('per_page', 50))))->withQueryString()
        );
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new CategoryResource($category->refresh()))
            ->additional(['message' => "Đã thêm danh mục \"{$category->name}\"."])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, Category $category): CategoryResource|JsonResponse
    {
        if (! $category->active && ! $request->user('sanctum')?->isAdmin()) {
            return response()->json(['message' => 'Danh mục không tồn tại hoặc đang ẩn.'], 404);
        }

        return new CategoryResource($category->loadCount('bouquets'));
    }

    public function update(UpdateCategoryRequest $request, Category $category): CategoryResource
    {
        $category->update($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new CategoryResource($category->fresh()))
            ->additional(['message' => "Đã cập nhật danh mục \"{$category->name}\"."]);
    }

    public function destroy(Category $category): JsonResponse
    {
        $count = $category->bouquets()->count();
        if ($count > 0) {
            return response()->json([
                'message' => "Không thể xóa danh mục \"{$category->name}\" vì đang có {$count} sản phẩm thuộc danh mục này.",
            ], 422);
        }

        $category->delete();
        Cache::forget(StorefrontCache::CACHE_KEY);

        return response()->json(['message' => "Đã xóa danh mục \"{$category->name}\"."]);
    }
}
