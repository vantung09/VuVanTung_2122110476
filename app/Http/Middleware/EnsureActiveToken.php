<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejects API tokens of accounts an admin has locked, and revokes the token used.
 */
class EnsureActiveToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user && $user->status === 'locked') {
            $user->currentAccessToken()?->delete();

            return response()->json(['message' => 'Tài khoản của bạn đã bị khóa bởi quản trị viên.'], 403);
        }

        return $next($request);
    }
}
