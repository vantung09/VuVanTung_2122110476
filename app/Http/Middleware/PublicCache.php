<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Lets the CDN (Vercel edge) cache public, read-only API responses for a short time.
 * Routes using this middleware must not depend on the session or the logged-in user.
 */
class PublicCache
{
    public function handle(Request $request, Closure $next, int $edgeSeconds = 30): Response
    {
        $response = $next($request);

        if ($request->isMethodCacheable() && $response->getStatusCode() === 200) {
            $response->headers->set(
                'Cache-Control',
                "public, max-age=0, s-maxage={$edgeSeconds}, stale-while-revalidate=300",
            );
        }

        return $response;
    }
}
