<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bouquet;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Contact;
use App\Models\Page;
use App\Models\Post;
use App\Models\PostCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function products(Request $request): JsonResponse
    {
        $query = Bouquet::with(['category', 'brand'])->where('active', true);

        if ($cat = trim((string) $request->query('category', ''))) {
            $query->whereHas('category', function ($q) use ($cat) {
                $q->where('active', true)->where(
                    is_numeric($cat) ? 'id' : 'slug',
                    $cat
                );
            });
        }

        if ($brand = trim((string) $request->query('brand', ''))) {
            $query->whereHas('brand', function ($q) use ($brand) {
                $q->where('active', true)->where(
                    is_numeric($brand) ? 'id' : 'slug',
                    $brand
                );
            });
        }

        if ($keyword = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($keyword) {
                $q->where('name', 'like', "%{$keyword}%")
                    ->orWhere('flowers', 'like', "%{$keyword}%")
                    ->orWhere('description', 'like', "%{$keyword}%")
                    ->orWhere('sku', 'like', "%{$keyword}%");
            });
        }

        if ($request->filled('min_price')) {
            $min = max(0, (int) $request->query('min_price'));
            $query->whereRaw('COALESCE(NULLIF(sale_price, 0), price) >= ?', [$min]);
        }

        if ($request->filled('max_price')) {
            $max = max(0, (int) $request->query('max_price'));
            if ($max > 0) {
                $query->whereRaw('COALESCE(NULLIF(sale_price, 0), price) <= ?', [$max]);
            }
        }

        $sort = (string) $request->query('sort', 'newest');
        if ($sort === 'price_asc') {
            $query->orderByRaw('COALESCE(NULLIF(sale_price, 0), price) ASC');
        } elseif ($sort === 'price_desc') {
            $query->orderByRaw('COALESCE(NULLIF(sale_price, 0), price) DESC');
        } elseif ($sort === 'bestseller') {
            $query->orderByDesc('sold_count')->orderByDesc('id');
        } else {
            $query->orderByDesc('id');
        }

        $perPage = min(24, max(4, (int) $request->query('per_page', 9)));
        $paginator = $query->paginate($perPage);

        $items = collect($paginator->items())->map(fn (Bouquet $x) => $this->formatProduct($x));

        return response()->json([
            'data' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'filters' => [
                'categories' => Category::where('active', true)->orderBy('sort')->get(['id', 'name', 'slug']),
                'brands' => Brand::where('active', true)->orderBy('sort')->get(['id', 'name', 'slug', 'origin']),
            ],
        ]);
    }

    public function productDetail(string $slug): JsonResponse
    {
        $product = Bouquet::with(['category', 'brand', 'stems'])
            ->where('slug', $slug)
            ->where('active', true)
            ->first();

        if (! $product) {
            return response()->json(['message' => 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.'], 404);
        }

        $related = Bouquet::with(['category', 'brand'])
            ->where('active', true)
            ->where('id', '!=', $product->id)
            ->when($product->category_id, fn ($q) => $q->where('category_id', $product->category_id))
            ->orderByDesc('sold_count')
            ->take(4)
            ->get()
            ->map(fn (Bouquet $x) => $this->formatProduct($x));

        return response()->json([
            'product' => $this->formatProduct($product) + [
                'composition' => array_map(
                    fn (array $row) => [
                        'name' => $row['name'],
                        'qty' => $row['qty'],
                        'image' => CatalogController::img($row['image'], null),
                    ],
                    $product->compositionRows(),
                ),
            ],
            'related' => $related,
        ]);
    }

    public function posts(Request $request): JsonResponse
    {
        $query = Post::with('category')->where('active', true);

        if ($topic = trim((string) $request->query('category', ''))) {
            $query->whereHas('category', function ($q) use ($topic) {
                $q->where('active', true)->where(
                    is_numeric($topic) ? 'id' : 'slug',
                    $topic
                );
            });
        }

        if ($keyword = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($keyword) {
                $q->where('title', 'like', "%{$keyword}%")
                    ->orWhere('excerpt', 'like', "%{$keyword}%");
            });
        }

        $paginator = $query->orderByDesc('id')->paginate(6);

        return response()->json([
            'data' => collect($paginator->items())->map(fn (Post $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'excerpt' => $p->excerpt,
                'thumbnail' => CatalogController::img($p->thumbnail, '/assets/img/p01-market.webp'),
                'author' => $p->author,
                'views' => $p->views,
                'category' => $p->category ? ['id' => $p->category->id, 'name' => $p->category->name, 'slug' => $p->category->slug] : null,
                'created_at' => $p->created_at?->format('d/m/Y'),
            ]),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
            'categories' => PostCategory::where('active', true)->orderBy('sort')->get(['id', 'name', 'slug']),
        ]);
    }

    public function postDetail(string $slug): JsonResponse
    {
        $post = Post::with('category')
            ->where('slug', $slug)
            ->where('active', true)
            ->first();

        if (! $post) {
            return response()->json(['message' => 'Bài viết không tồn tại hoặc đang ẩn.'], 404);
        }

        $post->increment('views');

        $related = Post::with('category')
            ->where('active', true)
            ->where('id', '!=', $post->id)
            ->when($post->post_category_id, fn ($q) => $q->where('post_category_id', $post->post_category_id))
            ->orderByDesc('id')
            ->take(3)
            ->get()
            ->map(fn (Post $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'excerpt' => $p->excerpt,
                'thumbnail' => CatalogController::img($p->thumbnail, '/assets/img/p01-market.webp'),
                'created_at' => $p->created_at?->format('d/m/Y'),
            ]);

        return response()->json([
            'post' => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'content' => $post->content,
                'thumbnail' => CatalogController::img($post->thumbnail, '/assets/img/p01-market.webp'),
                'author' => $post->author,
                'views' => $post->views,
                'category' => $post->category ? ['id' => $post->category->id, 'name' => $post->category->name, 'slug' => $post->category->slug] : null,
                'created_at' => $post->created_at?->format('d/m/Y'),
            ],
            'related' => $related,
        ]);
    }

    public function pages(): JsonResponse
    {
        return response()->json([
            'data' => Page::where('active', true)->orderBy('sort')->get(['id', 'title', 'slug']),
        ]);
    }

    public function pageDetail(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)->where('active', true)->first();
        if (! $page) {
            return response()->json(['message' => 'Trang nội dung không tồn tại hoặc đang ẩn.'], 404);
        }

        return response()->json([
            'page' => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'content' => $page->content,
                'updated_at' => $page->updated_at?->format('d/m/Y'),
            ],
        ]);
    }

    public function submitContact(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'nullable|email|max:120',
            'phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'subject' => 'required|string|max:150',
            'message' => 'required|string|min:10|max:2000',
        ], [
            'name.required' => 'Vui lòng nhập họ tên của bạn.',
            'phone.required' => 'Vui lòng nhập số điện thoại liên hệ.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'subject.required' => 'Vui lòng nhập tiêu đề liên hệ.',
            'message.required' => 'Vui lòng nhập nội dung lời nhắn.',
            'message.min' => 'Nội dung liên hệ cần tối thiểu 10 ký tự.',
        ]);

        $contact = Contact::create($v + ['status' => 'new']);

        return response()->json([
            'message' => 'Cảm ơn bạn đã gửi liên hệ! Xưởng hoa Tùng Flower sẽ phản hồi sớm nhất.',
            'id' => $contact->id,
        ], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatProduct(Bouquet $x): array
    {
        return [
            'id' => $x->id,
            'slug' => $x->slug,
            'sku' => $x->sku,
            'name' => $x->name,
            'flowers' => $x->flowers,
            'description' => $x->description,
            'price' => $x->price,
            'sale_price' => $x->sale_price,
            'effective_price' => $x->effectivePrice(),
            'stock' => $x->stock,
            'sold_count' => $x->sold_count,
            'is_new' => $x->is_new,
            'image' => CatalogController::img($x->image, '/assets/img/b01-rose-peony.webp'),
            'category' => $x->category ? [
                'id' => $x->category->id,
                'name' => $x->category->name,
                'slug' => $x->category->slug,
            ] : null,
            'brand' => $x->brand ? [
                'id' => $x->brand->id,
                'name' => $x->brand->name,
                'slug' => $x->brand->slug,
                'origin' => $x->brand->origin,
            ] : null,
        ];
    }
}
