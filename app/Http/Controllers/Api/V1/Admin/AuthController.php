<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\AdminRegisterRequest;
use App\Http\Resources\V1\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * Đăng nhập quản trị bằng token (Bearer). Khác thành viên: chỉ tài khoản có
 * vai trò admin, editor hoặc sale mới đăng nhập được, token tên 'admin-token'.
 */
class AuthController extends Controller
{
    public const STAFF_ROLES = ['admin', 'editor', 'sale'];

    public function login(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ], [
            'email.required' => 'Vui lòng nhập email đăng nhập.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
        ]);

        $user = User::where('email', strtolower(trim($v['email'])))
            ->whereIn('role', self::STAFF_ROLES)
            ->first();

        // Khác thành viên: tài khoản thành viên đăng nhập ở đây cũng nhận 401.
        if (! $user || ! Hash::check($v['password'], $user->password)) {
            return response()->json(['message' => 'Email hoặc mật khẩu quản trị không đúng.'], 401);
        }

        if ($user->status !== 'active') {
            return response()->json(['message' => 'Tài khoản đã bị khóa.'], 403);
        }

        return response()->json([
            'message' => 'Đăng nhập quản trị thành công.',
            'token' => $user->createToken('admin-token')->plainTextToken,
            'token_type' => 'Bearer',
            'data' => new UserResource($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => new UserResource($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Đã đăng xuất.']);
    }

    /**
     * register(AdminRegisterRequest): quyền (chỉ admin) và dữ liệu được kiểm tra trước khi vào hàm.
     * Trả 201 với thông tin tài khoản mới, không tạo token cho người được tạo.
     */
    public function register(AdminRegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated() + ['status' => 'active']);

        return (new UserResource($user))
            ->additional(['message' => 'Đã tạo tài khoản quản trị '.$user->email.'.'])
            ->response()
            ->setStatusCode(201);
    }
}
