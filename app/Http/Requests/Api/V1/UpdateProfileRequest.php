<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Sửa thông tin cá nhân. PUT cần đủ họ tên và SĐT; PATCH chỉ kiểm tra trường được gửi lên.
 * Không nhận email, role, status, password: đổi mật khẩu phải qua OTP.
 */
class UpdateProfileRequest extends FormRequest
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
        $required = $this->isMethod('PATCH') ? ['sometimes', 'required'] : ['required'];

        return [
            'name' => [...$required, 'string', 'max:100'],
            'phone' => [...$required, 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'address' => ['sometimes', 'nullable', 'string', 'max:220'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Họ tên không được để trống.',
            'phone.required' => 'Số điện thoại không được để trống.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng.',
        ];
    }
}
