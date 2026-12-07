<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetOtpMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Throwable;

class MemberAuthController extends Controller
{
    public function me(Request $request): JsonResponse
    {
        $user = Auth::user();
        if ($user && $user->status === 'locked') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json(['user' => null]);
        }

        return response()->json([
            'user' => $user ? $this->formatUser($user) : null,
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:120|unique:users,email',
            'phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'address' => 'nullable|string|max:200',
            'password' => 'required|string|min:6|confirmed',
        ], [
            'name.required' => 'Vui lòng nhập họ và tên.',
            'email.required' => 'Vui lòng nhập địa chỉ email.',
            'email.unique' => 'Email này đã được đăng ký tài khoản.',
            'phone.required' => 'Vui lòng nhập số điện thoại.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'password.min' => 'Mật khẩu cần tối thiểu 6 ký tự.',
            'password.confirmed' => 'Mật khẩu xác nhận không khớp.',
        ]);

        $user = User::create([
            'name' => $v['name'],
            'email' => strtolower(trim($v['email'])),
            'phone' => $v['phone'],
            'address' => $v['address'] ?? null,
            'password' => Hash::make($v['password']),
            'role' => 'member',
            'status' => 'active',
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'message' => 'Đăng ký tài khoản thành công! Chào mừng bạn đến với Tùng Flower.',
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ], [
            'email.required' => 'Vui lòng nhập email đăng nhập.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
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

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return response()->json([
            'message' => 'Đăng nhập thành công!',
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Đã đăng xuất khỏi tài khoản.',
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
        ]);

        $email = strtolower(trim($v['email']));
        $user = User::where('email', $email)->first();
        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['Không tìm thấy tài khoản gắn với email này.'],
            ]);
        }

        $code = (string) random_int(100000, 999999);
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $email],
            [
                'token' => Hash::make($code),
                'created_at' => Carbon::now(),
            ]
        );

        try {
            Mail::to($email)->send(new PasswordResetOtpMail($user->name, $code));
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Chưa gửi được email khôi phục, vui lòng thử lại sau ít phút.',
            ], 503);
        }

        return response()->json([
            'message' => 'Đã gửi mã khôi phục tới '.$email.' (hiệu lực 30 phút). Kiểm tra cả hộp thư Spam.',
            'dev_otp' => app()->environment('local', 'testing') ? $code : null,
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ], [
            'password.min' => 'Mật khẩu mới cần tối thiểu 6 ký tự.',
            'password.confirmed' => 'Mật khẩu xác nhận không khớp.',
        ]);

        $email = strtolower(trim($v['email']));
        $row = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $row || ! Hash::check(trim($v['token']), $row->token)) {
            throw ValidationException::withMessages([
                'token' => ['Mã khôi phục không hợp lệ.'],
            ]);
        }

        if ($row->created_at && Carbon::parse($row->created_at)->addMinutes(30)->isPast()) {
            throw ValidationException::withMessages([
                'token' => ['Mã khôi phục đã hết hạn, vui lòng yêu cầu mã mới.'],
            ]);
        }

        $user = User::where('email', $email)->firstOrFail();
        $user->update(['password' => Hash::make($v['password'])]);
        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return response()->json([
            'message' => 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.',
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = Auth::user();

        $v = $request->validate([
            'name' => 'required|string|max:100',
            'phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'address' => 'nullable|string|max:220',
            'current_password' => 'nullable|required_with:new_password|string',
            'new_password' => 'nullable|string|min:6|confirmed',
        ], [
            'name.required' => 'Họ tên không được để trống.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng.',
            'new_password.min' => 'Mật khẩu mới cần tối thiểu 6 ký tự.',
            'new_password.confirmed' => 'Xác nhận mật khẩu mới không khớp.',
        ]);

        if (! empty($v['new_password'])) {
            if (! Hash::check($v['current_password'] ?? '', $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['Mật khẩu hiện tại không chính xác.'],
                ]);
            }
            $user->password = Hash::make($v['new_password']);
        }

        $user->name = $v['name'];
        $user->phone = $v['phone'];
        $user->address = $v['address'] ?? null;
        $user->save();

        return response()->json([
            'message' => 'Đã cập nhật thông tin tài khoản thành công.',
            'user' => $this->formatUser($user),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUser(User $u): array
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'phone' => $u->phone,
            'address' => $u->address,
            'role' => $u->role,
            'status' => $u->status,
        ];
    }
}
