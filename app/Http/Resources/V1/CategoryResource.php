<?php

namespace App\Http\Resources\V1;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Category */
class CategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'image' => MediaUrl::absolute($this->image, null),
            'featured' => (bool) $this->featured,
            'sort' => $this->sort,
            'active' => (bool) $this->active,
            'products_count' => $this->whenCounted('bouquets'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'deleted_at' => $this->when($this->trashed(), fn () => $this->deleted_at->toIso8601String()),
        ];
    }
}
