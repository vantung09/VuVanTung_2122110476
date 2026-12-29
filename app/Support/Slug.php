<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Str;

final class Slug
{
    /**
     * A slug from $title that no other row of $modelClass uses: "hoa-hong", then "hoa-hong-2", ...
     * Soft-deleted rows count as used: they still hold their slug in the unique index.
     *
     * @param  class-string<Model>  $modelClass
     */
    public static function unique(string $modelClass, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'muc-'.strtolower(Str::random(5));
        $slug = $base;
        $i = 2;
        while ($modelClass::withoutGlobalScope(SoftDeletingScope::class)->where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
