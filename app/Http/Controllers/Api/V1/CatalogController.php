<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\CategoryResource;
use App\Http\Resources\V1\PostResource;
use App\Http\Resources\V1\ProductResource;
use App\Models\Bouquet;
use App\Models\Category;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CatalogController extends Controller
{
    public function categories(): AnonymousResourceCollection
    {
        $categories = Category::where('active', true)
            ->withCount(['bouquets' => fn ($q) => $q->where('active', true)])
            ->orderBy('sort')
            ->get();

        return CategoryResource::collection($categories);
    }

    public function products(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'q' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:120',
            'brand' => 'nullable|string|max:120',
            'sort' => 'nullable|in:newest,price_asc,price_desc,bestseller',
            'min_price' => 'nullable|integer|min:0',
            'max_price' => 'nullable|integer|min:0',
            'per_page' => 'nullable|integer|min:1|max:50',
        ]);

        $products = Bouquet::with(['category', 'brand'])
            ->where('active', true)
            ->storefrontFilter($request->query())
            ->paginate((int) $request->query('per_page', 12))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function product(int $id): JsonResponse
    {
        $product = Bouquet::with(['category', 'brand', 'stems'])
            ->where('active', true)
            ->find($id);

        if (! $product) {
            return response()->json(['message' => 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.'], 404);
        }

        $related = Bouquet::with(['category', 'brand'])
            ->where('active', true)
            ->where('id', '!=', $product->id)
            ->when($product->category_id, fn ($q) => $q->where('category_id', $product->category_id))
            ->orderByDesc('sold_count')
            ->take(6)
            ->get();

        return response()->json([
            'data' => new ProductResource($product),
            'related' => ProductResource::collection($related),
        ]);
    }

    public function posts(Request $request): AnonymousResourceCollection
    {
        $posts = Post::with('category')
            ->where('active', true)
            ->when(trim((string) $request->query('q', '')), fn ($q, $kw) => $q->whereLike('title', "%{$kw}%"))
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return PostResource::collection($posts);
    }

    public function post(string $slug): JsonResponse
    {
        $post = Post::with('category')->where('active', true)->where('slug', $slug)->first();
        if (! $post) {
            return response()->json(['message' => 'Bài viết không tồn tại hoặc đang ẩn.'], 404);
        }

        $post->increment('views');

        return response()->json(['data' => (new PostResource($post))->withContent()]);
    }
}
