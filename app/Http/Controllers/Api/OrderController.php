<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Addon;
use App\Models\Bouquet;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Promotion;
use App\Models\Size;
use App\Models\Stem;
use App\Models\Wrap;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public const STATUS_LABELS = [
        'pending' => 'Chờ xác nhận',
        'new' => 'Chờ xác nhận',
        'confirmed' => 'Đã xác nhận',
        'shipping' => 'Đang giao',
        'completed' => 'Hoàn tất',
        'cancelled' => 'Đã hủy',
    ];

    /**
     * Checkout from Cart (FUNC-ORDER-01 & FUNC-ORDER-02).
     */
    public function checkout(Request $request, CartController $cartCtrl): JsonResponse
    {
        $v = $request->validate([
            'customer_name' => 'required|string|max:100',
            'customer_phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'customer_email' => 'nullable|email|max:120',
            'address' => 'required|string|max:240',
            'payment_method' => 'required|in:cod,bank_transfer,momo,vnpay',
            'delivery_day' => 'nullable|integer|min:0|max:14',
            'delivery_slot' => 'nullable|string|max:32',
            'card_message' => 'nullable|string|max:200',
            'note' => 'nullable|string|max:500',
            'promo_code' => 'nullable|string|max:40',
        ], [
            'customer_name.required' => 'Vui lòng nhập họ tên người nhận.',
            'customer_phone.required' => 'Vui lòng nhập số điện thoại người nhận.',
            'customer_phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'address.required' => 'Vui lòng nhập địa chỉ giao hoa.',
            'payment_method.required' => 'Vui lòng chọn phương thức thanh toán.',
        ]);

        $rawCart = $request->session()->get('cart', []);
        if (empty($rawCart)) {
            throw ValidationException::withMessages([
                'cart' => ['Giỏ hàng đang trống. Vui lòng chọn sản phẩm trước khi đặt hàng.'],
            ]);
        }

        $deliveryDay = (int) ($v['delivery_day'] ?? 1);
        $deliveryDate = Carbon::today(config('app.timezone'))->addDays($deliveryDay);
        $deliverySlot = $v['delivery_slot'] ?? '10:00 – 12:00';

        $order = DB::transaction(function () use ($rawCart, $v, $deliveryDate, $deliverySlot) {
            $subtotal = 0;
            $preparedItems = [];

            foreach ($rawCart as $entry) {
                $qty = max(1, (int) ($entry['quantity'] ?? 1));
                if (($entry['type'] ?? 'bouquet') === 'bouquet') {
                    /** @var Bouquet|null $bq */
                    $bq = Bouquet::lockForUpdate()->find($entry['bouquet_id']);
                    if (! $bq || ! $bq->active) {
                        throw ValidationException::withMessages([
                            'cart' => ['Một sản phẩm trong giỏ đã ngừng kinh doanh.'],
                        ]);
                    }
                    if ($bq->stock < $qty) {
                        throw ValidationException::withMessages([
                            'cart' => ['Sản phẩm "'.$bq->name.'" chỉ còn '.$bq->stock.' bó trong kho.'],
                        ]);
                    }

                    $unitPrice = $bq->effectivePrice();
                    $lineTotal = $unitPrice * $qty;
                    $subtotal += $lineTotal;

                    $bq->decrement('stock', $qty);
                    $bq->increment('sold_count', $qty);

                    $preparedItems[] = [
                        'bouquet_id' => $bq->id,
                        'slug' => $bq->slug,
                        'name' => $bq->name,
                        'image' => $bq->image,
                        'unit_price' => $unitPrice,
                        'qty' => $qty,
                        'price' => $lineTotal,
                        'meta' => null,
                    ];
                } else {
                    $unitPrice = (int) $entry['unit_price'];
                    $lineTotal = $unitPrice * $qty;
                    $subtotal += $lineTotal;
                    $preparedItems[] = [
                        'bouquet_id' => null,
                        'slug' => 'custom',
                        'name' => $entry['name'],
                        'image' => $entry['image'] ?? '/assets/img/b01-rose-peony.webp',
                        'unit_price' => $unitPrice,
                        'qty' => $qty,
                        'price' => $lineTotal,
                        'meta' => $entry['meta'] ?? null,
                    ];
                }
            }

            $discount = 0;
            $promo = null;
            if (! empty($v['promo_code'])) {
                $promo = Promotion::lockForUpdate()->where('code', strtoupper(trim($v['promo_code'])))->first();
                if (! $promo) {
                    throw ValidationException::withMessages([
                        'promo_code' => ['Mã khuyến mãi không tồn tại.'],
                    ]);
                }
                if ($err = $promo->validateForAmount($subtotal)) {
                    throw ValidationException::withMessages([
                        'promo_code' => [$err],
                    ]);
                }
                $discount = $promo->computeDiscount($subtotal);
                $promo->increment('used_count');
            }

            $finalTotal = max(0, $subtotal - $discount);
            $firstTitle = count($preparedItems) === 1
                ? $preparedItems[0]['name']
                : $preparedItems[0]['name'].' (+'.(count($preparedItems) - 1).' mẫu khác)';

            $created = Order::create([
                'user_id' => Auth::id(),
                'code' => 'TF'.strtoupper(Str::random(6)),
                'type' => 'cart',
                'title' => $firstTitle,
                'items' => collect($preparedItems)->map(fn ($it) => [
                    'slug' => $it['slug'],
                    'name' => $it['name'],
                    'qty' => $it['qty'],
                    'unit_price' => $it['unit_price'],
                    'price' => $it['price'],
                ])->all(),
                'addons' => [],
                'size' => null,
                'delivery_date' => $deliveryDate,
                'delivery_slot' => $deliverySlot,
                'card_message' => $v['card_message'] ?? null,
                'customer_name' => $v['customer_name'],
                'customer_phone' => $v['customer_phone'],
                'customer_email' => $v['customer_email'] ?? Auth::user()?->email,
                'address' => $v['address'],
                'payment_method' => $v['payment_method'],
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'promotion_id' => $promo?->id,
                'promo_code' => $promo?->code,
                'total' => $finalTotal,
                'status' => 'pending',
                'note' => $v['note'] ?? null,
            ]);

            foreach ($preparedItems as $it) {
                OrderItem::create([
                    'order_id' => $created->id,
                    'bouquet_id' => $it['bouquet_id'],
                    'product_name' => $it['name'],
                    'product_image' => $it['image'],
                    'unit_price' => $it['unit_price'],
                    'quantity' => $it['qty'],
                    'line_total' => $it['price'],
                    'meta' => $it['meta'],
                ]);
            }

            OrderStatusHistory::create([
                'order_id' => $created->id,
                'from_status' => null,
                'to_status' => 'pending',
                'note' => 'Khách hàng tạo đơn đặt hoa mới.',
                'changed_by' => Auth::id(),
            ]);

            return $created;
        });

        $request->session()->forget('cart');
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đặt hàng thành công!',
            'code' => $order->code,
            'subtotal' => $order->subtotal,
            'discount_amount' => $order->discount_amount,
            'total' => $order->total,
            'status' => $order->status,
            'status_label' => self::STATUS_LABELS[$order->status] ?? $order->status,
            'zalo' => 'https://zalo.me/'.config('shop.zalo'),
            'summary' => $this->summary($order),
        ], 201);
    }

    /**
     * Quick-Order Drawer endpoint (also enforces stock deduction & promo code).
     */
    public function store(Request $request): JsonResponse
    {
        $v = $request->validate([
            'type' => 'required|in:bouquet,custom',
            'bouquet_id' => 'required_if:type,bouquet|nullable|integer|exists:bouquets,id',
            'size_id' => 'nullable|integer|exists:sizes,id',
            'stems' => 'required_if:type,custom|array|max:40',
            'stems.*.id' => 'required|integer|exists:stems,id',
            'stems.*.qty' => 'required|integer|min:1|max:30',
            'wrap_id' => 'nullable|integer|exists:wraps,id',
            'addon_ids' => 'array|max:4',
            'addon_ids.*' => 'integer|exists:addons,id',
            'delivery_day' => 'required|integer|min:0|max:6',
            'delivery_slot' => 'required|string|max:32',
            'card_message' => 'nullable|string|max:140',
            'customer_name' => 'required|string|max:80',
            'customer_phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'address' => 'required|string|max:200',
            'payment_method' => 'nullable|in:cod,bank_transfer,momo,vnpay',
            'promo_code' => 'nullable|string|max:40',
        ], [
            'customer_phone.regex' => 'Số điện thoại chưa đúng định dạng.',
            'customer_name.required' => 'Vui lòng cho tiệm biết tên người đặt.',
            'address.required' => 'Vui lòng nhập địa chỉ giao hoa.',
        ]);

        $date = Carbon::today(config('app.timezone'))->addDays($v['delivery_day']);
        if ($v['delivery_day'] === 0 && now(config('app.timezone'))->hour >= config('shop.same_day_cutoff')) {
            throw ValidationException::withMessages(['delivery_day' => 'Đã quá '.config('shop.same_day_cutoff').':00, tiệm sẽ giao từ ngày mai.']);
        }

        $order = DB::transaction(function () use ($v, $date) {
            $addons = Addon::whereIn('id', $v['addon_ids'] ?? [])->get();
            $subtotal = (int) $addons->sum('price');
            $size = null;
            $orderItemRow = null;

            if ($v['type'] === 'bouquet') {
                $bouquet = Bouquet::lockForUpdate()->where('active', true)->findOrFail($v['bouquet_id']);
                if ($bouquet->stock < 1) {
                    throw ValidationException::withMessages([
                        'bouquet_id' => ['Mẫu hoa "'.$bouquet->name.'" hiện đã tạm hết hàng.'],
                    ]);
                }
                $bouquet->decrement('stock', 1);
                $bouquet->increment('sold_count', 1);

                $size = isset($v['size_id']) ? Size::find($v['size_id']) : Size::orderBy('sort')->first();
                $base = (int) round($bouquet->effectivePrice() * ($size?->multiplier ?? 1) / 1000) * 1000;
                $subtotal += $base;
                $title = $bouquet->name;
                $items = [['slug' => $bouquet->slug, 'name' => $bouquet->name, 'flowers' => $bouquet->flowers, 'qty' => 1, 'unit_price' => $base, 'price' => $base]];
                $orderItemRow = [
                    'bouquet_id' => $bouquet->id,
                    'product_name' => $bouquet->name.($size ? ' (Cỡ '.$size->name.')' : ''),
                    'product_image' => $bouquet->image,
                    'unit_price' => $base,
                    'quantity' => 1,
                    'line_total' => $base,
                ];
            } else {
                $stems = Stem::whereIn('id', collect($v['stems'])->pluck('id'))->get()->keyBy('id');
                $items = collect($v['stems'])->map(fn ($s) => [
                    'slug' => $stems[$s['id']]->slug,
                    'name' => $stems[$s['id']]->name,
                    'qty' => $s['qty'],
                    'unit_price' => $stems[$s['id']]->price,
                    'price' => $stems[$s['id']]->price * $s['qty'],
                ])->values()->all();
                $wrap = isset($v['wrap_id']) ? Wrap::find($v['wrap_id']) : null;
                if ($wrap) {
                    $items[] = ['slug' => 'wrap-'.$wrap->slug, 'name' => 'Giấy gói '.$wrap->name, 'qty' => 1, 'unit_price' => $wrap->price, 'price' => $wrap->price];
                }
                $customSum = (int) collect($items)->sum('price');
                $subtotal += $customSum;
                $title = 'Bó hoa tự chọn ('.collect($v['stems'])->sum('qty').' cành)';
                $orderItemRow = [
                    'bouquet_id' => null,
                    'product_name' => $title,
                    'product_image' => $wrap ? "/assets/wraps/wrap-{$wrap->slug}-front.webp" : '/assets/img/b01-rose-peony.webp',
                    'unit_price' => $customSum,
                    'quantity' => 1,
                    'line_total' => $customSum,
                ];
            }

            $discount = 0;
            $promo = null;
            if (! empty($v['promo_code'])) {
                $promo = Promotion::lockForUpdate()->where('code', strtoupper(trim($v['promo_code'])))->first();
                if ($promo && ! $promo->validateForAmount($subtotal)) {
                    $discount = $promo->computeDiscount($subtotal);
                    $promo->increment('used_count');
                }
            }

            $total = max(0, $subtotal - $discount);

            $created = Order::create([
                'user_id' => Auth::id(),
                'code' => 'TF'.strtoupper(Str::random(6)),
                'type' => $v['type'],
                'title' => $title,
                'items' => $items,
                'addons' => $addons->map->only(['name', 'price'])->values()->all(),
                'size' => $size?->name,
                'delivery_date' => $date,
                'delivery_slot' => $v['delivery_slot'],
                'card_message' => $v['card_message'] ?? null,
                'customer_name' => $v['customer_name'],
                'customer_phone' => $v['customer_phone'],
                'customer_email' => Auth::user()?->email,
                'address' => $v['address'],
                'payment_method' => $v['payment_method'] ?? 'cod',
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'promotion_id' => $promo?->id,
                'promo_code' => $promo?->code,
                'total' => $total,
                'status' => 'pending',
            ]);

            OrderItem::create($orderItemRow + ['order_id' => $created->id]);

            OrderStatusHistory::create([
                'order_id' => $created->id,
                'from_status' => null,
                'to_status' => 'pending',
                'note' => 'Khách đặt nhanh qua ngăn đặt hoa.',
                'changed_by' => Auth::id(),
            ]);

            return $created;
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'code' => $order->code,
            'total' => $order->total,
            'zalo' => 'https://zalo.me/'.config('shop.zalo'),
            'summary' => $this->summary($order),
        ], 201);
    }

    public function show(string $code): JsonResponse
    {
        $order = Order::with(['orderItems', 'histories'])->where('code', strtoupper($code))->firstOrFail();

        return response()->json($this->formatOrder($order));
    }

    /**
     * Member Order History (FUNC-ORDER-03).
     */
    public function myOrders(Request $request): JsonResponse
    {
        $paginator = Order::withCount('orderItems')
            ->where('user_id', Auth::id())
            ->orderByDesc('id')
            ->paginate(10);

        return response()->json([
            'data' => collect($paginator->items())->map(fn (Order $o) => [
                'id' => $o->id,
                'code' => $o->code,
                'title' => $o->title,
                'subtotal' => $o->subtotal ?: $o->total,
                'discount_amount' => $o->discount_amount,
                'total' => $o->total,
                'payment_method' => $o->payment_method,
                'status' => $o->status === 'new' ? 'pending' : $o->status,
                'status_label' => self::STATUS_LABELS[$o->status] ?? $o->status,
                'can_cancel' => in_array($o->status, ['pending', 'new'], true),
                'items_count' => $o->order_items_count ?: count($o->items ?? []),
                'delivery_date' => $o->delivery_date?->format('d/m/Y'),
                'delivery_slot' => $o->delivery_slot,
                'created_at' => $o->created_at?->format('H:i d/m/Y'),
            ]),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    /**
     * Member Order Detail (FUNC-ORDER-04).
     */
    public function myOrderDetail(string $code): JsonResponse
    {
        $order = Order::with(['orderItems', 'histories.actor'])
            ->where('user_id', Auth::id())
            ->where('code', strtoupper($code))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng trong tài khoản của bạn.'], 404);
        }

        return response()->json(['order' => $this->formatOrder($order)]);
    }

    /**
     * Member Self-Cancel when status is 'pending' / 'Chờ xác nhận' (FUNC-ORDER-05).
     */
    public function cancelMyOrder(Request $request, string $code): JsonResponse
    {
        $v = $request->validate([
            'reason' => 'nullable|string|max:240',
        ]);

        $order = Order::with('orderItems')
            ->where('user_id', Auth::id())
            ->where('code', strtoupper($code))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng.'], 404);
        }

        if (! in_array($order->status, ['pending', 'new'], true)) {
            return response()->json([
                'message' => 'Chỉ có thể hủy đơn khi đơn hàng đang ở trạng thái "Chờ xác nhận".',
            ], 422);
        }

        DB::transaction(function () use ($order, $v) {
            $oldStatus = $order->status;
            $reason = trim((string) ($v['reason'] ?? '')) ?: 'Thành viên tự hủy đơn khi chờ xác nhận.';

            foreach ($order->orderItems as $item) {
                if ($item->bouquet_id) {
                    Bouquet::where('id', $item->bouquet_id)->increment('stock', $item->quantity);
                }
            }

            if ($order->promotion_id) {
                Promotion::where('id', $order->promotion_id)->where('used_count', '>', 0)->decrement('used_count');
            }

            $order->update([
                'status' => 'cancelled',
                'cancel_reason' => $reason,
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => $oldStatus,
                'to_status' => 'cancelled',
                'note' => $reason,
                'changed_by' => Auth::id(),
            ]);
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã hủy đơn hàng '.$order->code.' và hoàn lại số lượng tồn kho.',
            'order' => $this->formatOrder($order->fresh(['orderItems', 'histories.actor'])),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function formatOrder(Order $o): array
    {
        $normStatus = $o->status === 'new' ? 'pending' : $o->status;

        return [
            'id' => $o->id,
            'code' => $o->code,
            'type' => $o->type,
            'title' => $o->title,
            'size' => $o->size,
            'items' => $o->items,
            'order_items' => $o->orderItems->map(fn (OrderItem $it) => [
                'id' => $it->id,
                'bouquet_id' => $it->bouquet_id,
                'product_name' => $it->product_name,
                'product_image' => CatalogController::img($it->product_image, '/assets/img/b01-rose-peony.webp'),
                'unit_price' => $it->unit_price,
                'quantity' => $it->quantity,
                'line_total' => $it->line_total,
                'meta' => $it->meta,
            ]),
            'addons' => $o->addons,
            'delivery_date' => $o->delivery_date?->format('d/m/Y'),
            'delivery_slot' => $o->delivery_slot,
            'card_message' => $o->card_message,
            'customer_name' => $o->customer_name,
            'customer_phone' => $o->customer_phone,
            'customer_email' => $o->customer_email,
            'address' => $o->address,
            'payment_method' => $o->payment_method,
            'subtotal' => $o->subtotal ?: $o->total,
            'discount_amount' => $o->discount_amount,
            'promo_code' => $o->promo_code,
            'total' => $o->total,
            'status' => $normStatus,
            'status_label' => self::STATUS_LABELS[$normStatus] ?? $normStatus,
            'can_cancel' => $normStatus === 'pending',
            'cancel_reason' => $o->cancel_reason,
            'note' => $o->note,
            'created_at' => $o->created_at?->format('H:i d/m/Y'),
            'histories' => $o->histories->map(fn (OrderStatusHistory $h) => [
                'id' => $h->id,
                'from_status' => $h->from_status,
                'to_status' => $h->to_status,
                'to_label' => self::STATUS_LABELS[$h->to_status] ?? $h->to_status,
                'note' => $h->note,
                'actor' => $h->actor?->name,
                'created_at' => $h->created_at?->format('H:i d/m/Y'),
            ]),
            'summary' => $this->summary($o),
        ];
    }

    private function summary(Order $o): string
    {
        $fmt = fn ($n) => number_format((int) $n, 0, ',', '.').'₫';
        $lines = ["Đơn {$o->code} · Tùng Flower", $o->title.($o->size ? " · cỡ {$o->size}" : '')];
        foreach ($o->items ?? [] as $i) {
            $lines[] = '• '.($i['qty'] ?? 1).' × '.$i['name'].' ('.$fmt($i['price'] ?? 0).')';
        }
        foreach ($o->addons ?? [] as $a) {
            $lines[] = '+ '.$a['name'];
        }
        if ($o->discount_amount > 0) {
            $lines[] = 'Khuyến mãi ('.$o->promo_code.'): -'.$fmt($o->discount_amount);
        }
        $lines[] = 'Giao: '.$o->delivery_date?->format('d/m/Y').' · '.$o->delivery_slot;
        $lines[] = 'Người nhận: '.$o->customer_name.' · '.$o->customer_phone;
        $lines[] = 'Địa chỉ: '.$o->address;
        if ($o->card_message) {
            $lines[] = 'Thiệp: “'.$o->card_message.'”';
        }
        $lines[] = 'Tổng thanh toán: '.$fmt($o->total);

        return implode("\n", $lines);
    }
}
