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
    /** Trên 6 ký tự, có ít nhất 1 chữ số và 1 ký tự đặc biệt. */
    private const PASSWORD_RULES = ['string', 'min:7', 'regex:/[0-9]/', 'regex:/[^\p{L}\p{N}\s]/u', 'confirmed'];

    /** Số di động Việt Nam: 0/84/+84 + đầu số 3, 5, 7, 8, 9 + 8 chữ số. */
    public const PHONE_RULES = ['required', 'string', 'regex:/^(\+?84|0)[35789][0-9]{8}$/'];

    private const PASSWORD_MIN_MESSAGE = 'Mật khẩu phải trên 6 ký tự.';

    private const PASSWORD_FORMAT_MESSAGE = 'Mật khẩu phải có ít nhất 1 chữ số và 1 ký tự đặc biệt (ví dụ: @, #, !).';

    public const PHONE_MESSAGE = 'Số điện thoại phải là số di động Việt Nam gồm 10 chữ số (ví dụ: 0912345678).';

    public const EMAIL_MESSAGE = 'Email chưa đúng định dạng (ví dụ: ten@gmail.com).';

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
            'email' => 'required|email:filter|max:120|unique:users,email',
            'phone' => self::PHONE_RULES,
            'address' => 'nullable|string|max:200',
            'password' => ['required', ...self::PASSWORD_RULES],
        ], [
            'name.required' => 'Vui lòng nhập họ và tên.',
            'email.required' => 'Vui lòng nhập địa chỉ email.',
            'email.email' => self::EMAIL_MESSAGE,
            'email.unique' => 'Email này đã được đăng ký tài khoản.',
            'phone.required' => 'Vui lòng nhập số điện thoại.',
            'phone.regex' => self::PHONE_MESSAGE,
            'password.min' => self::PASSWORD_MIN_MESSAGE,
            'password.regex' => self::PASSWORD_FORMAT_MESSAGE,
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

    /**
     * Quên mật khẩu trên web, bước 1: nhập email để nhận mã khôi phục 6 số.
     * Người dùng chưa đăng nhập nên mã gắn với email, lưu ở bảng password_reset_tokens.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
        ], [
            'email.required' => 'Vui lòng nhập địa chỉ email.',
            'email.email' => self::EMAIL_MESSAGE,
        ]);

        $email = strtolower(trim($v['email']));
        $user = User::where('email', $email)->first();
        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['Không tìm thấy tài khoản gắn với email này.'],
            ]);
        }

        // Mỗi email chỉ có một mã: xin lại thì mã mới thay mã cũ. Chỉ lưu bản băm.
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
        ]);
    }

    /** Quên mật khẩu trên web, bước 2: kiểm tra mã trong email rồi đặt mật khẩu mới. */
    public function resetPassword(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => ['required', ...self::PASSWORD_RULES],
        ], [
            'email.email' => self::EMAIL_MESSAGE,
            'password.min' => self::PASSWORD_MIN_MESSAGE,
            'password.regex' => self::PASSWORD_FORMAT_MESSAGE,
            'password.confirmed' => 'Mật khẩu xác nhận không khớp.',
        ]);

        $email = strtolower(trim($v['email']));
        $row = DB::table('password_reset_tokens')->where('email', $email)->first();

        // Chưa xin mã, hoặc mã nhập vào không khớp bản băm đã lưu.
        if (! $row || ! Hash::check(trim($v['token']), $row->token)) {
            throw ValidationException::withMessages([
                'token' => ['Mã khôi phục không hợp lệ.'],
            ]);
        }

        // Mã chỉ có hiệu lực 30 phút kể từ lúc gửi.
        if ($row->created_at && Carbon::parse($row->created_at)->addMinutes(30)->isPast()) {
            throw ValidationException::withMessages([
                'token' => ['Mã khôi phục đã hết hạn, vui lòng yêu cầu mã mới.'],
            ]);
        }

        $user = User::where('email', $email)->firstOrFail();
        $user->update(['password' => Hash::make($v['password'])]);
        // Xóa mã để không dùng lại được lần hai.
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
            'phone' => self::PHONE_RULES,
            'address' => 'nullable|string|max:220',
            'current_password' => 'nullable|required_with:new_password|string',
            'new_password' => ['nullable', ...self::PASSWORD_RULES],
        ], [
            'name.required' => 'Họ tên không được để trống.',
            'phone.regex' => self::PHONE_MESSAGE,
            'new_password.min' => self::PASSWORD_MIN_MESSAGE,
            'new_password.regex' => self::PASSWORD_FORMAT_MESSAGE,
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
