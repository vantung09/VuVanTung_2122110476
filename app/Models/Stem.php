<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Stem extends Model
{
    protected $guarded = [];

    protected $casts = ['price' => 'integer', 'filler' => 'boolean', 'big' => 'boolean', 'multiplier' => 'float'];

    public function bouquets(): BelongsToMany
    {
        return $this->belongsToMany(Bouquet::class)->withPivot(['qty', 'sort']);
    }
}
