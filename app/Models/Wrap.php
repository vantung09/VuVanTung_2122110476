<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Wrap extends Model
{
    protected $guarded = [];

    protected $casts = ['price' => 'integer', 'filler' => 'boolean', 'big' => 'boolean', 'multiplier' => 'float'];
}
