<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bouquet;
use App\Models\Promotion;
use App\Models\Stem;
use App\Models\Wrap;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->buildCartPayload($request));
    }

    public function add(Request $request): JsonResponse
    {
        $v = $request->validate([
            'type' => 'nullable|in:bouquet,custom',
            'bouquet_id' => 'required_without:type|nullable|integer|exists:bouquets,id',
            'quantity' => 'nullable|integer|min:1|max:50',
            'stems' => 'required_if:type,custom|array|min:1|max:40',
            'stems.*.id' => 'required_with:stems|integer|exists:stems,id',
            'stems.*.qty' => 'required_with:stems|integer|min:1|max:30',
            'wrap_id' => 'nullable|integer|exists:wraps,id',
        ]);

        $type = $v['type'] ?? 'bouquet';
        $qty = (int) ($v['quantity'] ?? 1);
        $cart = $request->session()->get('cart', []);

        if ($type === 'bouquet') {
            $bouquet = Bouquet::where('active', true)->find($v['bouquet_id']);
            if (! $bouquet) {
                return response()->json(['message' => 'Sản phẩm không tồn tại hoặc đã ngừng bán.'], 404);
            }

            $key = 'bq_'.$bouquet->id;
            $existingQty = (int) ($cart[$key]['quantity'] ?? 0);
            $newQty = $existingQty + $qty;

            if ($bouquet->stock <= 0) {
                throw ValidationException::withMessages([
                    'quantity' => ['Sản phẩm "'.$bouquet->name.'" hiện đã tạm hết hàng.'],
                ]);
            }

            if ($newQty > $bouquet->stock) {
                throw ValidationException::withMessages([
                    'quantity' => ['Kho chỉ còn '.$bouquet->stock.' sản phẩm "'.$bouquet->name.'" (giỏ của bạn đang có '.$existingQty.').'],
                ]);
            }

            $cart[$key] = [
                'key' => $key,
                'type' => 'bouquet',
                'bouquet_id' => $bouquet->id,
                'quantity' => $newQty,
            ];
        } else {
            $stems = Stem::whereIn('id', collect($v['stems'])->pluck('id'))->get()->keyBy('id');
            $stemDetails = collect($v['stems'])->map(fn ($s) => [
                'id' => $s['id'],
                'slug' => $stems[$s['id']]->slug,
                'name' => $stems[$s['id']]->name,
                'qty' => (int) $s['qty'],
                'price' => $stems[$s['id']]->price,
            ])->values()->all();

            $wrap = isset($v['wrap_id']) ? Wrap::find($v['wrap_id']) : Wrap::orderBy('sort')->first();
            $unitPrice = collect($stemDetails)->sum(fn ($x) => $x['price'] * $x['qty']) + ($wrap?->price ?? 0);
            $totalStems = collect($stemDetails)->sum('qty');
            $key = 'custom_'.substr(md5(json_encode([$stemDetails, $wrap?->id])), 0, 10);

            $cart[$key] = [
                'key' => $key,
                'type' => 'custom',
                'bouquet_id' => null,
                'name' => "Bó hoa tự chọn ({$totalStems} cành)",
                'flowers' => collect($stemDetails)->map(fn ($x) => "{$x['qty']} {$x['name']}")->implode(' · '),
                'image' => $wrap ? "/assets/wraps/wrap-{$wrap->slug}-front.webp" : '/assets/img/b01-rose-peony.webp',
                'unit_price' => (int) $unitPrice,
                'quantity' => (int) ($cart[$key]['quantity'] ?? 0) + $qty,
                'meta' => [
                    'stems' => $stemDetails,
                    'wrap' => $wrap ? ['id' => $wrap->id, 'name' => $wrap->name, 'price' => $wrap->price] : null,
                ],
            ];
        }

        $request->session()->put('cart', $cart);

        return response()->json([
            'message' => 'Đã thêm sản phẩm vào giỏ hàng.',
            'cart' => $this->buildCartPayload($request),
        ]);
    }

    public function update(Request $request, string $key): JsonResponse
    {
        $v = $request->validate([
            'quantity' => 'required|integer|min:1|max:50',
        ]);

        $cart = $request->session()->get('cart', []);
        if (! isset($cart[$key])) {
            return response()->json(['message' => 'Không tìm thấy sản phẩm trong giỏ hàng.'], 404);
        }

        $newQty = (int) $v['quantity'];
        if (($cart[$key]['type'] ?? 'bouquet') === 'bouquet') {
            $bouquet = Bouquet::where('active', true)->find($cart[$key]['bouquet_id']);
            if (! $bouquet) {
                unset($cart[$key]);
                $request->session()->put('cart', $cart);

                return response()->json(['message' => 'Sản phẩm không còn kinh doanh và đã được gỡ khỏi giỏ.'], 422);
            }
            if ($newQty > $bouquet->stock) {
                throw ValidationException::withMessages([
                    'quantity' => ['Số lượng vượt quá tồn kho hiện tại (chỉ còn '.$bouquet->stock.' bó).'],
                ]);
            }
        }

        $cart[$key]['quantity'] = $newQty;
        $request->session()->put('cart', $cart);

        return response()->json([
            'message' => 'Đã cập nhật số lượng.',
            'cart' => $this->buildCartPayload($request),
        ]);
    }

    public function remove(Request $request, string $key): JsonResponse
    {
        $cart = $request->session()->get('cart', []);
        unset($cart[$key]);
        $request->session()->put('cart', $cart);

        return response()->json([
            'message' => 'Đã xóa sản phẩm khỏi giỏ hàng.',
            'cart' => $this->buildCartPayload($request),
        ]);
    }

    public function clear(Request $request): JsonResponse
    {
        $request->session()->forget('cart');

        return response()->json([
            'message' => 'Đã làm trống giỏ hàng.',
            'cart' => $this->buildCartPayload($request),
        ]);
    }

    public function checkPromotion(Request $request): JsonResponse
    {
        $v = $request->validate([
            'code' => 'required|string|max:40',
            'subtotal' => 'nullable|integer|min:0',
        ]);

        $cartData = $this->buildCartPayload($request);
        $subtotal = isset($v['subtotal']) ? (int) $v['subtotal'] : (int) $cartData['subtotal'];

        $promo = Promotion::where('code', strtoupper(trim($v['code'])))->first();
        if (! $promo) {
            return response()->json(['message' => 'Mã khuyến mãi không tồn tại.'], 422);
        }

        if ($err = $promo->validateForAmount($subtotal)) {
            return response()->json(['message' => $err], 422);
        }

        $discount = $promo->computeDiscount($subtotal);

        return response()->json([
            'valid' => true,
            'code' => $promo->code,
            'name' => $promo->name,
            'type' => $promo->type,
            'value' => $promo->value,
            'discount_amount' => $discount,
            'final_total' => max(0, $subtotal - $discount),
            'message' => 'Đã áp dụng mã '.$promo->code.' (-'.number_format($discount, 0, ',', '.').'₫).',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function buildCartPayload(Request $request): array
    {
        $raw = $request->session()->get('cart', []);
        $bouquetIds = collect($raw)->where('type', 'bouquet')->pluck('bouquet_id')->filter()->all();
        $bouquets = Bouquet::whereIn('id', $bouquetIds)->get()->keyBy('id');

        $items = [];
        $changed = false;

        foreach ($raw as $key => $entry) {
            if (($entry['type'] ?? 'bouquet') === 'bouquet') {
                $b = $bouquets->get($entry['bouquet_id']);
                if (! $b || ! $b->active) {
                    unset($raw[$key]);
                    $changed = true;

                    continue;
                }
                $qty = min((int) $entry['quantity'], max(1, $b->stock));
                if ($b->stock === 0) {
                    $qty = 0;
                }
                if ($qty !== (int) $entry['quantity']) {
                    if ($qty === 0) {
                        unset($raw[$key]);
                    } else {
                        $raw[$key]['quantity'] = $qty;
                    }
                    $changed = true;
                    if ($qty === 0) {
                        continue;
                    }
                }
                $unit = $b->effectivePrice();
                $items[] = [
                    'key' => $key,
                    'type' => 'bouquet',
                    'bouquet_id' => $b->id,
                    'slug' => $b->slug,
                    'name' => $b->name,
                    'flowers' => $b->flowers,
                    'image' => CatalogController::img($b->image, '/assets/img/b01-rose-peony.webp'),
                    'price' => $b->price,
                    'sale_price' => $b->sale_price,
                    'unit_price' => $unit,
                    'stock' => $b->stock,
                    'quantity' => $qty,
                    'line_total' => $unit * $qty,
                ];
            } else {
                $unit = (int) $entry['unit_price'];
                $qty = (int) $entry['quantity'];
                $items[] = [
                    'key' => $key,
                    'type' => 'custom',
                    'bouquet_id' => null,
                    'slug' => null,
                    'name' => $entry['name'],
                    'flowers' => $entry['flowers'],
                    'image' => CatalogController::img($entry['image'] ?? null, '/assets/img/b01-rose-peony.webp'),
                    'price' => $unit,
                    'sale_price' => null,
                    'unit_price' => $unit,
                    'stock' => 99,
                    'quantity' => $qty,
                    'line_total' => $unit * $qty,
                    'meta' => $entry['meta'] ?? null,
                ];
            }
        }

        if ($changed) {
            $request->session()->put('cart', $raw);
        }

        $subtotal = collect($items)->sum('line_total');
        $totalQty = collect($items)->sum('quantity');

        return [
            'items' => $items,
            'subtotal' => (int) $subtotal,
            'total_qty' => (int) $totalQty,
        ];
    }
}
