<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserOtp extends Model
{
    public const CHANGE_PASSWORD = 'change_password';

    public const VALID_MINUTES = 10;

    public const RESEND_SECONDS = 60;

    public const MAX_ATTEMPTS = 5;

    protected $fillable = ['user_id', 'purpose', 'code_hash', 'attempts', 'expires_at'];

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
