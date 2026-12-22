<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Quản trị viên tạo tài khoản nhân viên (admin, editor, sale).
 */
class AdminRegisterRequest extends FormRequest
{
    /**
     * Chỉ tài khoản có role 'admin' mới được tạo tài khoản quản trị.
     * Trả false -> Laravel tự trả 403 "This action is unauthorized.".
     */
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('email')) {
            $this->merge(['email' => strtolower(trim((string) $this->input('email')))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:120|unique:users,email',
            'phone' => ['nullable', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'password' => 'required|string|min:6|confirmed',
            'role' => 'required|in:admin,editor,sale',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Vui lòng nhập họ tên.',
            'email.required' => 'Vui lòng nhập email đăng nhập.',
            'email.email' => 'Email chưa đúng định dạng.',
            'email.unique' => 'Email đã được dùng cho tài khoản khác.',
            'phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
            'password.min' => 'Mật khẩu cần tối thiểu 6 ký tự.',
            'password.confirmed' => 'Mật khẩu xác nhận không khớp.',
            'role.required' => 'Vui lòng chọn vai trò.',
            'role.in' => 'Vai trò chỉ nhận: admin, editor, sale.',
        ];
    }
}
