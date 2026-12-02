<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Season extends Model
{
    protected $guarded = [];

    protected $casts = ['is_now' => 'boolean'];

    public function bouquet(): BelongsTo
    {
        return $this->belongsTo(Bouquet::class);
    }
}
