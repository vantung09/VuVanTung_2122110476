<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Bouquet extends Model
{
    protected $guarded = [];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'on_rack' => 'boolean',
            'active' => 'boolean',
            'is_new' => 'boolean',
            'price' => 'integer',
            'sale_price' => 'integer',
            'stock' => 'integer',
            'sold_count' => 'integer',
        ];
    }

    public function effectivePrice(): int
    {
        if ($this->sale_price !== null && $this->sale_price > 0 && $this->sale_price < $this->price) {
            return $this->sale_price;
        }

        return $this->price;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function occasions(): BelongsToMany
    {
        return $this->belongsToMany(Occasion::class)->withPivot('sort');
    }

    /**
     * Flower stems this product is made of, with the quantity of each.
     */
    public function stems(): BelongsToMany
    {
        return $this->belongsToMany(Stem::class)->withPivot(['qty', 'sort'])->orderBy('bouquet_stem.sort');
    }

    /**
     * @return list<array{id: int, name: string, image: string, price: int, qty: int, subtotal: int}>
     */
    public function compositionRows(): array
    {
        return $this->stems->map(fn (Stem $stem) => [
            'id' => $stem->id,
            'name' => $stem->name,
            'image' => $stem->image,
            'price' => $stem->price,
            'qty' => (int) $stem->pivot->qty,
            'subtotal' => $stem->price * (int) $stem->pivot->qty,
        ])->values()->all();
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function stockMovementItems(): HasMany
    {
        return $this->hasMany(StockMovementItem::class);
    }
}
