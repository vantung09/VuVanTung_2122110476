<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\CatalogController as StorefrontCache;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreBrandRequest;
use App\Http\Requests\Api\V1\UpdateBrandRequest;
use App\Http\Resources\V1\BrandResource;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;

/**
 * CRUD thương hiệu (nguồn hoa): GET công khai; POST / PUT / PATCH / DELETE cần token admin.
 * Khách chỉ thấy thương hiệu đang bật (active); admin có token thấy tất cả.
 */
class BrandController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdmin = (bool) $request->user('sanctum')?->isAdmin();

        $query = Brand::query()
            ->withCount(['bouquets' => fn ($q) => $isAdmin ? $q : $q->where('active', true)])
            ->when(! $isAdmin, fn ($q) => $q->where('active', true))
            ->orderBy('sort')
            ->orderBy('id');

        if ($search = trim((string) $request->input('search', $request->input('q', '')))) {
            $query->where(fn ($q) => $q->whereLike('name', "%{$search}%")->orWhereLike('origin', "%{$search}%"));
        }

        if ($isAdmin && $request->has('active')) {
            $query->where('active', $request->boolean('active'));
        }

        return BrandResource::collection(
            $query->paginate(min(100, max(1, $request->integer('per_page', 50))))->withQueryString()
        );
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $brand = Brand::create($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new BrandResource($brand->refresh()))
            ->additional(['message' => "Đã thêm thương hiệu \"{$brand->name}\"."])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, Brand $brand): BrandResource|JsonResponse
    {
        if (! $brand->active && ! $request->user('sanctum')?->isAdmin()) {
            return response()->json(['message' => 'Thương hiệu không tồn tại hoặc đang ẩn.'], 404);
        }

        return new BrandResource($brand->loadCount('bouquets'));
    }

    public function update(UpdateBrandRequest $request, Brand $brand): BrandResource
    {
        $brand->update($request->validated());
        Cache::forget(StorefrontCache::CACHE_KEY);

        return (new BrandResource($brand->fresh()))
            ->additional(['message' => "Đã cập nhật thương hiệu \"{$brand->name}\"."]);
    }

    public function destroy(Brand $brand): JsonResponse
    {
        $count = $brand->bouquets()->count();
        if ($count > 0) {
            return response()->json([
                'message' => "Không thể xóa thương hiệu \"{$brand->name}\" vì đang có {$count} sản phẩm gắn với thương hiệu này.",
            ], 422);
        }

        $brand->delete();
        Cache::forget(StorefrontCache::CACHE_KEY);

        return response()->json(['message' => "Đã xóa thương hiệu \"{$brand->name}\"."]);
    }
}
