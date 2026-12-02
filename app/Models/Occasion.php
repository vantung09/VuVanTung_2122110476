<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Occasion extends Model
{
    protected $guarded = [];

    protected $casts = ['dark' => 'boolean'];

    public function bouquets(): BelongsToMany
    {
        return $this->belongsToMany(Bouquet::class)->withPivot('sort')->orderBy('bouquet_occasion.sort');
    }
}
