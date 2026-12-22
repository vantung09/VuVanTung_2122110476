<?php

namespace App\Http\Resources\V1;

use App\Models\Bouquet;
use App\Models\Stem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Bouquet */
class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'brand_id' => $this->brand_id,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'name' => $this->name,
            'flowers' => $this->flowers,
            'description' => $this->description,
            'price' => $this->price,
            'sale_price' => $this->sale_price,
            'effective_price' => $this->effectivePrice(),
            'on_sale' => $this->effectivePrice() < $this->price,
            'stock' => $this->stock,
            'in_stock' => $this->stock > 0,
            'sold_count' => $this->sold_count,
            'is_new' => $this->is_new,
            'on_rack' => $this->on_rack,
            'active' => $this->active,
            'image' => MediaUrl::absolute($this->image),
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ] : null),
            'brand' => $this->whenLoaded('brand', fn () => $this->brand ? [
                'id' => $this->brand->id,
                'name' => $this->brand->name,
                'origin' => $this->brand->origin,
            ] : null),
            'composition' => $this->whenLoaded('stems', fn () => $this->stems->map(fn (Stem $stem) => [
                'name' => $stem->name,
                'qty' => (int) $stem->pivot->qty,
                'image' => MediaUrl::absolute($stem->image, null),
            ])->values()),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
