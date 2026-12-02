<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Addon;
use App\Models\Banner;
use App\Models\Bouquet;
use App\Models\Category;
use App\Models\Menu;
use App\Models\Occasion;
use App\Models\Post;
use App\Models\Season;
use App\Models\SiteSetting;
use App\Models\Size;
use App\Models\Stem;
use App\Models\Wrap;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class CatalogController extends Controller
{
    public const CACHE_KEY = 'catalog.v4';

    public function index(): JsonResponse
    {
        $data = Cache::remember(self::CACHE_KEY, now()->addSeconds(30), fn () => $this->build());

        return response()->json($data);
    }

    /**
     * Build pure PHP arrays/scalars (no Eloquent/Collection instances) so database cache
     * serialization with allowed_classes=false always unserializes cleanly.
     *
     * @return array<string, mixed>
     */
    private function build(): array
    {
        $b = fn (Bouquet $x): array => [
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
            'category' => $x->category ? [
                'id' => $x->category->id,
                'name' => $x->category->name,
                'slug' => $x->category->slug,
            ] : null,
            'brand' => $x->brand ? [
                'id' => $x->brand->id,
                'name' => $x->brand->name,
                'slug' => $x->brand->slug,
            ] : null,
            'image' => self::img($x->image, '/assets/img/b01-rose-peony.webp'),
        ];

        $setting = SiteSetting::first();
        $shopCfg = config('shop');
        if ($setting) {
            $shopCfg = array_merge($shopCfg, array_filter([
                'name' => $setting->site_name,
                'tagline' => $setting->tagline,
                'phone' => $setting->phone,
                'zalo' => $setting->zalo,
                'address' => $setting->address,
                'hours' => $setting->hours,
                'email' => $setting->email,
                'logo' => $setting->logo ? self::img($setting->logo, $setting->logo) : null,
                'facebook_url' => $setting->facebook_url,
                'instagram_url' => $setting->instagram_url,
                'tiktok_url' => $setting->tiktok_url,
                'seo_title' => $setting->seo_title,
                'seo_description' => $setting->seo_description,
            ], fn ($v) => $v !== null && $v !== ''));
        }

        return [
            'rack' => Bouquet::with(['category', 'brand'])
                ->where('active', true)
                ->where('on_rack', true)
                ->orderBy('rack_order')
                ->get()
                ->map($b)
                ->values()
                ->all(),
            'featured_categories' => Category::where('active', true)
                ->where('featured', true)
                ->withCount(['bouquets' => fn ($q) => $q->where('active', true)])
                ->orderBy('sort')
                ->get()
                ->map(fn (Category $c): array => [
                    'id' => $c->id,
                    'name' => $c->name,
                    'slug' => $c->slug,
                    'description' => $c->description,
                    'image' => self::img($c->image, '/assets/img/b01-rose-peony.webp'),
                    'products_count' => $c->bouquets_count,
                ])
                ->values()
                ->all(),
            'new_products' => Bouquet::with(['category', 'brand'])
                ->where('active', true)
                ->orderByDesc('is_new')
                ->orderByDesc('id')
                ->take(8)
                ->get()
                ->map($b)
                ->values()
                ->all(),
            'best_sellers' => Bouquet::with(['category', 'brand'])
                ->where('active', true)
                ->orderByDesc('sold_count')
                ->take(8)
                ->get()
                ->map($b)
                ->values()
                ->all(),
            'banners' => Banner::where('active', true)
                ->orderBy('sort')
                ->get()
                ->map(fn (Banner $bn): array => [
                    'id' => $bn->id,
                    'title' => $bn->title,
                    'subtitle' => $bn->subtitle,
                    'image' => self::img($bn->image, '/assets/img/hero-rose-desk.webp'),
                    'link_url' => $bn->link_url,
                    'button_text' => $bn->button_text,
                ])
                ->values()
                ->all(),
            'menus' => [
                'header' => Menu::where('active', true)
                    ->where('position', 'header')
                    ->orderBy('sort')
                    ->get(['id', 'name', 'url', 'target'])
                    ->map(fn (Menu $m): array => [
                        'id' => $m->id,
                        'name' => $m->name,
                        'url' => $m->url,
                        'target' => $m->target,
                    ])
                    ->values()
                    ->all(),
                'footer' => Menu::where('active', true)
                    ->where('position', 'footer')
                    ->orderBy('sort')
                    ->get(['id', 'name', 'url', 'target'])
                    ->map(fn (Menu $m): array => [
                        'id' => $m->id,
                        'name' => $m->name,
                        'url' => $m->url,
                        'target' => $m->target,
                    ])
                    ->values()
                    ->all(),
            ],
            'latest_posts' => Post::with('category')
                ->where('active', true)
                ->orderByDesc('id')
                ->take(4)
                ->get()
                ->map(fn (Post $p): array => [
                    'id' => $p->id,
                    'title' => $p->title,
                    'slug' => $p->slug,
                    'excerpt' => $p->excerpt,
                    'thumbnail' => self::img($p->thumbnail, '/assets/img/p01-market.webp'),
                    'category' => $p->category ? ['name' => $p->category->name, 'slug' => $p->category->slug] : null,
                    'created_at' => $p->created_at?->format('d/m/Y'),
                ])
                ->values()
                ->all(),
            'occasions' => Occasion::with(['bouquets.category', 'bouquets.brand'])
                ->orderBy('sort')
                ->get()
                ->map(fn (Occasion $o): array => [
                    'slug' => $o->slug,
                    'name' => $o->name,
                    'line' => $o->line,
                    'bg' => $o->bg,
                    'ink' => $o->ink,
                    'accent' => $o->accent,
                    'dark' => $o->dark,
                    'tag' => $o->tag,
                    'sets' => $o->bouquets->where('active', true)->values()->map($b)->values()->all(),
                ])
                ->values()
                ->all(),
            'stems' => Stem::orderBy('sort')
                ->get()
                ->map(fn (Stem $s): array => [
                    'id' => $s->id,
                    'slug' => $s->slug,
                    'name' => $s->name,
                    'price' => $s->price,
                    'filler' => $s->filler,
                    'big' => $s->big,
                    'image' => self::img($s->image, null),
                ])
                ->filter(fn (array $s): bool => (bool) $s['image'])
                ->values()
                ->all(),
            'wraps' => Wrap::orderBy('sort')
                ->get()
                ->map(fn (Wrap $w): array => [
                    'id' => $w->id,
                    'slug' => $w->slug,
                    'name' => $w->name,
                    'swatch' => $w->swatch,
                    'swatch_dark' => $w->swatch_dark,
                    'price' => $w->price,
                    'back_image' => self::img("/assets/wraps/wrap-{$w->slug}-back.webp", null),
                    'front_image' => self::img("/assets/wraps/wrap-{$w->slug}-front.webp", null),
                ])
                ->values()
                ->all(),
            'sizes' => Size::orderBy('sort')
                ->get(['id', 'name', 'note', 'multiplier'])
                ->map(fn (Size $sz): array => [
                    'id' => $sz->id,
                    'name' => $sz->name,
                    'note' => $sz->note,
                    'multiplier' => (float) $sz->multiplier,
                ])
                ->values()
                ->all(),
            'addons' => Addon::orderBy('sort')
                ->get(['id', 'name', 'price'])
                ->map(fn (Addon $ad): array => [
                    'id' => $ad->id,
                    'name' => $ad->name,
                    'price' => $ad->price,
                ])
                ->values()
                ->all(),
            'seasons' => Season::with(['bouquet.category', 'bouquet.brand'])
                ->orderBy('sort')
                ->get()
                ->map(fn (Season $s): array => [
                    'months' => $s->months,
                    'name' => $s->name,
                    'note' => $s->note,
                    'now' => $s->is_now,
                    'image' => self::img($s->bouquet?->image, '/assets/img/b01-rose-peony.webp'),
                    'bouquet' => $s->bouquet && $s->bouquet->active ? $b($s->bouquet) : null,
                ])
                ->values()
                ->all(),
            'hero' => self::img('/assets/img/hero-rose-desk.webp', '/assets/img/b01-rose-peony.webp'),
            'atelier' => [
                ['time' => '4:30', 'title' => 'Đón hoa lúc rạng sáng', 'desc' => 'Hoa Đà Lạt về Hà Nội trong đêm; hoa ta được tuyển chọn ở chợ Quảng An khi trời còn sương sớm.', 'image' => self::img('/assets/img/p01-market.webp', '')],
                ['time' => '8:00', 'title' => 'Sơ chế & ngậm nước', 'desc' => 'Cắt vát từng gốc cành bằng dao bén, tỉa lá thừa và để hoa ngậm nước mát suốt ba tiếng trước khi lên kệ.', 'image' => self::img('/assets/img/p02-conditioning.webp', '')],
                ['time' => '10:00', 'title' => 'Bó tay theo câu chuyện của bạn', 'desc' => 'Mỗi bó tại Tùng Flower là một bản phối riêng — sắc hoa, giấy lụa và ruy băng được chọn theo tính cách người nhận.', 'image' => self::img('/assets/img/p03-ribbon.webp', '')],
                ['time' => '12:00', 'title' => 'Đến tay người thương', 'desc' => 'Đơn đặt trước 10 giờ được giao trước trưa; còn lại giao trong 2 giờ khắp nội thành Hà Nội, kèm thiệp viết tay và ảnh chụp bó hoa trước khi lên đường.', 'image' => self::img('/assets/img/p04-delivery.webp', '')],
            ],
            'shop' => $shopCfg,
        ];
    }

    public static function img(?string $path, ?string $fallback): ?string
    {
        if (! $path) {
            return $fallback;
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }
        $local = public_path(ltrim($path, '/'));
        if (is_file($local)) {
            return $path.'?v='.filemtime($local);
        }

        return $fallback;
    }
}
