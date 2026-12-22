<?php

namespace App\Http\Resources\V1;

use App\Http\Controllers\Api\OrderController;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Order */
class OrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $status = $this->status === 'new' ? 'pending' : $this->status;

        return [
            'id' => $this->id,
            'code' => $this->code,
            'title' => $this->title,
            'status' => $status,
            'status_label' => OrderController::STATUS_LABELS[$status] ?? $status,
            'can_cancel' => $status === 'pending',
            'subtotal' => $this->subtotal ?: $this->total,
            'discount_amount' => $this->discount_amount,
            'promo_code' => $this->promo_code,
            'total' => $this->total,
            'payment_method' => $this->payment_method,
            'payment_method_label' => $this->paymentMethodLabel(),
            'payment_status' => $this->isPaid() ? 1 : 0,
            'payment_status_label' => $this->isPaid() ? 'Đã thanh toán' : 'Chưa thanh toán',
            'customer_name' => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'customer_email' => $this->customer_email,
            'address' => $this->address,
            'delivery_date' => $this->delivery_date?->toDateString(),
            'delivery_slot' => $this->delivery_slot,
            'card_message' => $this->card_message,
            'note' => $this->note,
            'cancel_reason' => $this->cancel_reason,
            'items_count' => $this->whenCounted('orderItems'),
            'items' => $this->whenLoaded('orderItems', fn () => $this->orderItems->map(fn (OrderItem $it) => [
                'id' => $it->id,
                'product_id' => $it->bouquet_id,
                'name' => $it->product_name,
                'image' => MediaUrl::absolute($it->product_image),
                'unit_price' => $it->unit_price,
                'quantity' => $it->quantity,
                'line_total' => $it->line_total,
            ])->values()),
            'histories' => $this->whenLoaded('histories', fn () => $this->histories->map(fn (OrderStatusHistory $h) => [
                'status' => $h->to_status,
                'label' => OrderController::STATUS_LABELS[$h->to_status] ?? $h->to_status,
                'note' => $h->note,
                'changed_by' => $h->relationLoaded('actor') ? $h->actor?->name : null,
                'created_at' => $h->created_at?->toIso8601String(),
            ])->values()),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
