<?php

namespace App\Models;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class Order extends Model
{
    public const STATUS_LABELS = [
        'pending' => 'Chờ xác nhận',
        'confirmed' => 'Đã xác nhận',
        'shipping' => 'Đang giao',
        'completed' => 'Hoàn tất',
        'cancelled' => 'Đã hủy',
    ];

    /** Trạng thái được phép chuyển tiếp từ mỗi trạng thái. Hoàn tất và Đã hủy là trạng thái cuối. */
    public const STATUS_FLOW = [
        'pending' => ['confirmed', 'cancelled'],
        'confirmed' => ['shipping', 'cancelled'],
        'shipping' => ['completed', 'cancelled'],
        'completed' => [],
        'cancelled' => [],
    ];

    public const PAYMENT_METHODS = [
        'cod' => 'Thanh toán khi nhận hàng',
        'bank_transfer' => 'Chuyển khoản ngân hàng',
        'momo' => 'Ví MoMo',
        'vnpay' => 'VNPay',
    ];

    protected $guarded = [];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'items' => 'array',
            'addons' => 'array',
            'delivery_date' => 'date',
            'subtotal' => 'integer',
            'discount_amount' => 'integer',
            'total' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function promotion(): BelongsTo
    {
        return $this->belongsTo(Promotion::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('id');
    }

    /** Trạng thái hiện tại; đơn cũ lưu 'new' được coi như 'pending'. */
    public function currentStatus(): string
    {
        return $this->status === 'new' ? 'pending' : (string) $this->status;
    }

    public function statusLabel(): string
    {
        return self::STATUS_LABELS[$this->currentStatus()] ?? $this->currentStatus();
    }

    public function paymentMethodLabel(): string
    {
        return self::PAYMENT_METHODS[$this->payment_method] ?? (string) $this->payment_method;
    }

    /**
     * Đơn giao hoàn tất là đã thu tiền (COD), chuyển khoản/ví điện tử coi như đã thanh toán khi hoàn tất.
     */
    public function isPaid(): bool
    {
        return $this->currentStatus() === 'completed';
    }

    /**
     * Không nhảy cóc trạng thái (Chờ xác nhận -> Hoàn tất), không mở lại đơn đã hủy hay đã hoàn tất.
     */
    public function canTransitionTo(string $next): bool
    {
        return in_array($next, self::STATUS_FLOW[$this->currentStatus()] ?? [], true);
    }

    /**
     * Mọi thay đổi trạng thái đều đi qua đây: hủy đơn thì hoàn kho và hoàn lượt mã,
     * luôn ghi một dòng lịch sử kèm người thao tác (null khi khách tự thao tác).
     */
    public function changeStatus(string $next, ?string $note = null, ?User $actor = null): self
    {
        DB::transaction(function () use ($next, $note, $actor) {
            $from = $this->currentStatus();

            if ($next === 'cancelled') {
                foreach ($this->orderItems as $item) {
                    if ($item->bouquet_id) {
                        Bouquet::where('id', $item->bouquet_id)->increment('stock', $item->quantity);
                    }
                }
                if ($this->promotion_id) {
                    Promotion::where('id', $this->promotion_id)->where('used_count', '>', 0)->decrement('used_count');
                }
            }

            $this->update(array_filter([
                'status' => $next,
                'cancel_reason' => $next === 'cancelled' ? $note : null,
            ], fn ($v) => $v !== null));

            OrderStatusHistory::create([
                'order_id' => $this->id,
                'from_status' => $from,
                'to_status' => $next,
                'note' => $note ?: 'Cập nhật trạng thái sang '.(self::STATUS_LABELS[$next] ?? $next).'.',
                'changed_by' => $actor?->id,
            ]);
        });

        return $this;
    }

    /**
     * Hóa đơn PDF khổ A4, dùng chung cho thành viên và quản trị.
     */
    public function invoicePdf(): Response
    {
        $this->loadMissing('orderItems');

        return Pdf::loadView('invoices.order', [
            'order' => $this,
            'shop' => config('shop'),
        ])->setPaper('a4')->download('HoaDon_'.$this->code.'.pdf');
    }
}
