<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Mã OTP đang chờ xác nhận của một tài khoản (bảng user_otps).
 *
 * Quy trình đổi mật khẩu bằng OTP:
 *   Bước 1. POST /api/v1/auth/password/otp: nhập mật khẩu hiện tại, hệ thống gửi mã 6 số về email.
 *   Bước 2. PUT  /api/v1/auth/password: nhập mã và mật khẩu mới, đúng mã thì mật khẩu được đổi.
 * Code xử lý: Api\V1\AuthController::sendPasswordOtp() và changePassword().
 */
class UserOtp extends Model
{
    /** Mục đích của mã: mã xin để đổi mật khẩu không dùng được cho việc khác. */
    public const CHANGE_PASSWORD = 'change_password';

    /** Mã hết hạn sau 10 phút. */
    public const VALID_MINUTES = 10;

    /** Phải chờ 60 giây mới được gửi mã mới, tránh gửi email liên tục. */
    public const RESEND_SECONDS = 60;

    /** Sai 5 lần thì mã bị khóa, tránh dò lần lượt 1 triệu mã 6 số. */
    public const MAX_ATTEMPTS = 5;

    protected $fillable = ['user_id', 'purpose', 'code_hash', 'attempts', 'expires_at'];

    // Không để bản băm của mã lọt ra JSON trả về.
    protected $hidden = ['code_hash'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'attempts' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Số giây còn phải chờ trước khi được gửi mã mới (0 = gửi được ngay). */
    public function secondsUntilResend(): int
    {
        return (int) max(0, $this->updated_at->timestamp + self::RESEND_SECONDS - now()->timestamp);
    }
}
