<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Email chứa mã OTP đổi mật khẩu, gửi từ AuthController::sendPasswordOtp().
 * Nội dung: resources/views/emails/change-password-otp (bản HTML) và -text (bản chữ thường).
 */
class ChangePasswordOtpMail extends Mailable
{
    public function __construct(
        public string $customerName,
        public string $otpCode,
        public int $validMinutes,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Mã OTP đổi mật khẩu Tùng Flower');
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.change-password-otp',
            text: 'emails.change-password-otp-text',
        );
    }
}
