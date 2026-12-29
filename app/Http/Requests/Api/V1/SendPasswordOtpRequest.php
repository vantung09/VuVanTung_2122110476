<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Bước 1 đổi mật khẩu: nhập đúng mật khẩu hiện tại thì mới gửi OTP về email.
 */
class SendPasswordOtpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // current_password:sanctum so với mật khẩu của chủ token đang gửi request.
            // Nhờ vậy người chỉ lấy được token, không biết mật khẩu, không xin được mã.
            'current_password' => 'required|string|current_password:sanctum',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'current_password.required' => 'Vui lòng nhập mật khẩu hiện tại.',
            'current_password.current_password' => 'Mật khẩu hiện tại không chính xác.',
        ];
    }
}
