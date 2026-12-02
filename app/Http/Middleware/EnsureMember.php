<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureMember
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();
        if (! $user) {
            return response()->json([
                'message' => 'Vui lòng đăng nhập tài khoản thành viên để thực hiện chức năng này.',
            ], 401);
        }

        if ($user->status === 'locked') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'Tài khoản của bạn đã bị khóa bởi quản trị viên.',
            ], 403);
        }

        return $next($request);
    }
}
