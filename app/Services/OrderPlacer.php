<?php

namespace App\Services;

use App\Models\Bouquet;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Promotion;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Places a cart order: checks stock, deducts it, applies a promotion code and
 * records the order, its line items and the first status history row.
 *
 * Shared by the session-based web checkout and the token-based mobile API (v1).
 */
class OrderPlacer
{
    /**
     * @param  list<array<string, mixed>>  $entries  Cart entries: ['type' => 'bouquet', 'bouquet_id' => int, 'quantity' => int]
     *                                               or custom entries ['type' => 'custom', 'name', 'unit_price', 'quantity', 'image'?, 'meta'?].
     * @param  array<string, mixed>  $data  Validated customer / delivery fields.
     */
    public function place(array $entries, array $data, ?User $user = null): Order
    {
        if (empty($entries)) {
            throw ValidationException::withMessages([
                'cart' => ['Giỏ hàng đang trống. Vui lòng chọn sản phẩm trước khi đặt hàng.'],
            ]);
        }

        $deliveryDay = (int) ($data['delivery_day'] ?? 1);
        $deliveryDate = Carbon::today(config('app.timezone'))->addDays($deliveryDay);
        $deliverySlot = $data['delivery_slot'] ?? '10:00 – 12:00';

        return DB::transaction(function () use ($entries, $data, $user, $deliveryDate, $deliverySlot) {
            $subtotal = 0;
            $preparedItems = [];

            foreach ($entries as $entry) {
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
            if (! empty($data['promo_code'])) {
                $promo = Promotion::lockForUpdate()->where('code', strtoupper(trim($data['promo_code'])))->first();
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
                'user_id' => $user?->id,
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
                'card_message' => $data['card_message'] ?? null,
                'customer_name' => $data['customer_name'],
                'customer_phone' => $data['customer_phone'],
                'customer_email' => $data['customer_email'] ?? $user?->email,
                'address' => $data['address'],
                'payment_method' => $data['payment_method'],
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'promotion_id' => $promo?->id,
                'promo_code' => $promo?->code,
                'total' => $finalTotal,
                'status' => 'pending',
                'note' => $data['note'] ?? null,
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
                'note' => $data['history_note'] ?? 'Khách hàng tạo đơn đặt hoa mới.',
                'changed_by' => $user?->id,
            ]);

            return $created;
        });
    }

    /**
     * Cancel a pending order: restore stock and promotion usage, record history.
     */
    public function cancel(Order $order, ?string $reason, ?User $actor): Order
    {
        DB::transaction(function () use ($order, $reason, $actor) {
            $oldStatus = $order->status;
            $reason = trim((string) $reason) ?: 'Thành viên tự hủy đơn khi chờ xác nhận.';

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
                'changed_by' => $actor?->id,
            ]);
        });

        return $order;
    }
}
