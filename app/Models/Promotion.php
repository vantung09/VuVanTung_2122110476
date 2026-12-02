<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class Promotion extends Model
{
    protected $guarded = [];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'value' => 'integer',
            'min_order_amount' => 'integer',
            'max_discount' => 'integer',
            'usage_limit' => 'integer',
            'used_count' => 'integer',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'active' => 'boolean',
        ];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function validateForAmount(int $subtotal): ?string
    {
        $now = Carbon::now();
        if (! $this->active) {
            return 'Mã khuyến mãi hiện đang tạm ngưng.';
        }
        if ($this->starts_at && $now->lt($this->starts_at)) {
            return 'Mã khuyến mãi chưa đến thời gian áp dụng.';
        }
        if ($this->expires_at && $now->gt($this->expires_at)) {
            return 'Mã khuyến mãi đã hết hạn.';
        }
        if ($this->usage_limit !== null && $this->used_count >= $this->usage_limit) {
            return 'Mã khuyến mãi đã hết lượt sử dụng.';
        }
        if ($subtotal < $this->min_order_amount) {
            return 'Đơn hàng cần tối thiểu '.number_format($this->min_order_amount, 0, ',', '.').'₫ để áp dụng mã này.';
        }

        return null;
    }

    public function computeDiscount(int $subtotal): int
    {
        if ($this->type === 'percent') {
            $disc = (int) round($subtotal * min(100, $this->value) / 100);
            if ($this->max_discount !== null && $this->max_discount > 0) {
                $disc = min($disc, $this->max_discount);
            }

            return min($subtotal, $disc);
        }

        return min($subtotal, $this->value);
    }
}
