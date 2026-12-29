<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ChangePasswordRequest;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Requests\Api\V1\SendPasswordOtpRequest;
use App\Http\Requests\Api\V1\UpdateProfileRequest;
use App\Http\Resources\V1\UserResource;
use App\Mail\ChangePasswordOtpMail;
use App\Models\User;
use App\Models\UserOtp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Throwable;

class AuthController extends Controller
{
    /** Đăng ký thành viên: role luôn là 'member', không lấy từ client. */
    public function register(RegisterRequest $request): JsonResponse
    {
        $v = $request->validated();

        $user = User::create([
            'name' => $v['name'],
            'email' => $v['email'],
            'phone' => $v['phone'],
            'address' => $v['address'] ?? null,
            'password' => $v['password'],
            'role' => 'member',
            'status' => 'active',
        ]);

        return $this->tokenResponse($user, $v['device_name'] ?? 'mobile', 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $v = $request->validated();

        $user = User::where('email', $v['email'])->first();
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

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->update($request->validated());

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

    /**
     * Đổi mật khẩu, bước 1: gửi mã OTP về email của tài khoản đang đăng nhập.
     *
     * Trước khi vào đây request đã qua: Bearer Token (sai: 401), giới hạn 5 lần/phút (quá: 429)
     * và SendPasswordOtpRequest kiểm tra mật khẩu hiện tại (sai: 422).
     */
    public function sendPasswordOtp(SendPasswordOtpRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $key = ['user_id' => $user->id, 'purpose' => UserOtp::CHANGE_PASSWORD];

        // 1. Mã trước vừa gửi chưa đủ 60 giây: từ chối và báo số giây còn phải chờ.
        $wait = UserOtp::where($key)->first()?->secondsUntilResend() ?? 0;
        if ($wait > 0) {
            return response()
                ->json(['message' => "Mã OTP vừa được gửi, vui lòng thử lại sau {$wait} giây."], 429)
                ->header('Retry-After', (string) $wait);
        }

        // 2. Tạo mã 6 số. random_int khó đoán hơn rand; str_pad giữ số 0 ở đầu (vd 004217).
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        // 3. Bỏ mã cũ, lưu mã mới. Chỉ lưu bản băm: lộ cơ sở dữ liệu cũng không đọc được mã.
        UserOtp::where($key)->delete();
        $otp = UserOtp::create($key + [
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(UserOtp::VALID_MINUTES),
        ]);

        // 4. Gửi mã gốc qua email, nơi duy nhất người dùng nhìn thấy mã.
        try {
            Mail::to($user->email)->send(new ChangePasswordOtpMail($user->name, $code, UserOtp::VALID_MINUTES));
        } catch (Throwable $exception) {
            report($exception);
            $otp->delete(); // mail chưa đi thì cho phép gửi lại ngay

            return response()->json(['message' => 'Chưa gửi được email, vui lòng thử lại sau ít phút.'], 503);
        }

        // 5. Báo đã gửi. Trên máy chủ thật, phản hồi không chứa mã.
        $body = ['message' => "Đã gửi mã OTP tới {$user->email} (hiệu lực ".UserOtp::VALID_MINUTES.' phút). Kiểm tra cả hộp thư Spam.'];
        if (app()->environment('local', 'testing')) {
            $body['dev_otp'] = $code; // chỉ có trên máy lập trình, để thử bằng Postman
        }

        return response()->json($body);
    }

    /**
     * Đổi mật khẩu, bước 2: kiểm tra OTP rồi lưu mật khẩu mới.
     *
     * ChangePasswordRequest đã kiểm tra trước: mã đủ 6 số, mật khẩu mới từ 6 ký tự,
     * xác nhận khớp và khác mật khẩu hiện tại.
     */
    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $v = $request->validated();

        // Trả lỗi ra ngoài thay vì throw bên trong: throw sẽ rollback luôn số lần nhập sai.
        $error = DB::transaction(function () use ($user, $v): ?string {
            // 1. Lấy mã của tài khoản này. lockForUpdate khóa dòng dữ liệu để nhiều request
            //    gửi cùng lúc không vượt được giới hạn 5 lần nhập sai (MySQL; SQLite bỏ qua lệnh này).
            $otp = UserOtp::where('user_id', $user->id)
                ->where('purpose', UserOtp::CHANGE_PASSWORD)
                ->lockForUpdate()
                ->first();

            // 2. Loại các trường hợp mã không còn dùng được: chưa xin, đã khóa, hết hạn.
            if (! $otp) {
                return 'Bạn chưa yêu cầu mã OTP.';
            }
            if ($otp->attempts >= UserOtp::MAX_ATTEMPTS) {
                return 'Bạn đã nhập sai quá nhiều lần, vui lòng yêu cầu mã mới.';
            }
            if ($otp->expires_at->isPast()) {
                return 'Mã OTP đã hết hạn, vui lòng yêu cầu mã mới.';
            }

            // 3. So mã người dùng nhập với bản băm. Sai thì cộng một lần sai và báo số lần còn lại.
            if (! Hash::check($v['otp'], $otp->code_hash)) {
                // Không đổi updated_at: thời gian chờ gửi lại tính từ lúc gửi mã.
                UserOtp::withoutTimestamps(fn () => $otp->increment('attempts'));
                $left = UserOtp::MAX_ATTEMPTS - $otp->attempts;

                return $left > 0
                    ? "Mã OTP không đúng. Bạn còn {$left} lần thử."
                    : 'Bạn đã nhập sai quá nhiều lần, vui lòng yêu cầu mã mới.';
            }

            // 4. Đúng mã: lưu mật khẩu mới, hủy mã, đăng xuất thiết bị khác.
            $user->update(['password' => $v['password']]); // cast 'hashed' tự băm
            $otp->delete(); // mỗi mã chỉ dùng một lần
            // Đăng xuất các thiết bị khác, giữ lại token đang dùng.
            $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();

            return null;
        });

        if ($error !== null) {
            throw ValidationException::withMessages(['otp' => [$error]]);
        }

        return response()->json(['message' => 'Đổi mật khẩu thành công. Các thiết bị khác đã được đăng xuất.']);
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
