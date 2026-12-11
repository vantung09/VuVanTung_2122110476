<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const PHONE_RULE = 'regex:/^(\+?84|0)[0-9]{9,10}$/';

    public function register(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:120|unique:users,email',
            'phone' => ['required', 'string', self::PHONE_RULE],
            'address' => 'nullable|string|max:200',
            'password' => 'required|string|min:6|confirmed',
            'device_name' => 'nullable|string|max:80',
        ], [
            'email.unique' => 'Email này đã được đăng ký tài khoản.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'password.min' => 'Mật khẩu cần tối thiểu 6 ký tự.',
            'password.confirmed' => 'Mật khẩu xác nhận không khớp.',
        ]);

        $user = User::create([
            'name' => $v['name'],
            'email' => strtolower(trim($v['email'])),
            'phone' => $v['phone'],
            'address' => $v['address'] ?? null,
            'password' => $v['password'],
            'role' => 'member',
            'status' => 'active',
        ]);

        return $this->tokenResponse($user, $v['device_name'] ?? 'mobile', 201);
    }

    public function login(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
            'device_name' => 'nullable|string|max:80',
        ]);

        $user = User::where('email', strtolower(trim($v['email'])))->first();
        if (! $user || ! Hash::check($v['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email hoặc mật khẩu không chính xác.'],
            ]);
        }

        if ($user->status === 'locked') {
            return response()->json([
                'message' => 'Tài khoản của bạn hiện đang bị khóa. Vui lòng liên hệ tiệm để được hỗ trợ.',
            ], 403);
        }

        return $this->tokenResponse($user, $v['device_name'] ?? 'mobile');
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => new UserResource($request->user())]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $v = $request->validate([
            'name' => 'required|string|max:100',
            'phone' => ['required', 'string', self::PHONE_RULE],
            'address' => 'nullable|string|max:220',
            'current_password' => 'nullable|required_with:new_password|string',
            'new_password' => 'nullable|string|min:6|confirmed',
        ], [
            'phone.regex' => 'Số điện thoại chưa đúng định dạng.',
            'new_password.confirmed' => 'Xác nhận mật khẩu mới không khớp.',
        ]);

        if (! empty($v['new_password'])) {
            if (! Hash::check($v['current_password'] ?? '', $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['Mật khẩu hiện tại không chính xác.'],
                ]);
            }
            $user->password = $v['new_password'];
        }

        $user->fill([
            'name' => $v['name'],
            'phone' => $v['phone'],
            'address' => $v['address'] ?? null,
        ])->save();

        return response()->json([
            'message' => 'Đã cập nhật thông tin tài khoản.',
            'data' => new UserResource($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Đã đăng xuất.']);
    }

    private function tokenResponse(User $user, string $device, int $status = 200): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken($device)->plainTextToken,
            'token_type' => 'Bearer',
            'data' => new UserResource($user),
        ], $status);
    }
}
