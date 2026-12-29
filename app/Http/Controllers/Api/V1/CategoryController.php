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
 * CRUD danh mục: GET công khai; POST / PUT / PATCH / DELETE cần token quản trị.
 * Khách chỉ thấy danh mục đang bật (active); admin, editor, sale có token thấy tất cả.
 * Xóa là xóa mềm: xem lại ở trashed(), khôi phục bằng restore(), xóa hẳn bằng forceDelete().
 */
class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $isStaff = (bool) $request->user('sanctum')?->isStaff();

        $query = Category::query()
            ->withCount(['bouquets' => fn ($q) => $isStaff ? $q : $q->where('active', true)])
            ->when(! $isStaff, fn ($q) => $q->where('active', true))
            ->orderBy('sort')
            ->orderBy('id');

        if ($search = trim((string) $request->input('search', $request->input('q', '')))) {
            $query->whereLike('name', "%{$search}%");
        }

        if ($isStaff && $request->has('active')) {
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
        if (! $category->active && ! $request->user('sanctum')?->isStaff()) {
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

    /** Danh mục đã xóa mềm, mới xóa xếp trước. */
    public function trashed(Request $request): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            Category::onlyTrashed()
                ->orderByDesc('deleted_at')
                ->orderByDesc('id')
                ->paginate(min(100, max(1, $request->integer('per_page', 50))))
                ->withQueryString()
        );
    }

    public function restore(int $id): CategoryResource
    {
        $category = Category::onlyTrashed()->findOrFail($id);
        $category->restore();
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new CategoryResource($category))
            ->additional(['message' => "Đã khôi phục danh mục \"{$category->name}\"."]);
    }

    /** Xóa vĩnh viễn, chỉ áp dụng cho danh mục đã xóa mềm. */
    public function forceDelete(int $id): JsonResponse
    {
        $category = Category::onlyTrashed()->findOrFail($id);
        $category->forceDelete();

        return response()->json(['message' => "Đã xóa vĩnh viễn danh mục \"{$category->name}\"."]);
    }
}
