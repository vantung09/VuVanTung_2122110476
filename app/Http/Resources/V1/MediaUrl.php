<?php

namespace App\Http\Resources\V1;

use App\Http\Controllers\Api\CatalogController;

/**
 * Mobile clients cannot resolve site-relative paths, so every image URL in v1 is absolute.
 */
final class MediaUrl
{
    public static function absolute(?string $path, ?string $fallback = '/assets/img/b01-rose-peony.webp'): ?string
    {
        $resolved = CatalogController::img($path, $fallback);
        if ($resolved === null || preg_match('#^https?://#', $resolved)) {
            return $resolved;
        }

        return url($resolved);
    }
}
