<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class PasswordResetOtpMail extends Mailable
{
    public function __construct(
        public string $customerName,
        public string $otpCode,
        public int $validMinutes = 30,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Mã khôi phục mật khẩu Tùng Flower: '.$this->otpCode,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.password-reset-otp',
            text: 'emails.password-reset-otp-text',
        );
    }
}
