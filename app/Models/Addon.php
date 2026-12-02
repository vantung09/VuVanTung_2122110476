<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Addon extends Model
{
    protected $guarded = [];

    protected $casts = ['price' => 'integer', 'filler' => 'boolean', 'big' => 'boolean', 'multiplier' => 'float'];
}
