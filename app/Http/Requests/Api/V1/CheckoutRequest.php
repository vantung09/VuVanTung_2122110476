<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Dữ liệu đặt hàng gửi từ app/web. Không có subtotal, total, discount, status trong rules:
 * client gửi lên cũng bị bỏ qua, tiền luôn do server tính.
 */
class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('promo_code')) {
            $this->merge(['promo_code' => strtoupper(trim((string) $this->input('promo_code')))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'items' => 'required|array|min:1|max:30',
            'items.*.product_id' => 'required|integer|distinct',
            'items.*.quantity' => 'required|integer|min:1|max:50',
            'customer_name' => 'required|string|max:100',
            // Bắt đầu bằng 0 (hoặc +84), 10–11 chữ số.
            'customer_phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'customer_email' => 'nullable|email|max:120',
            'address' => 'required|string|max:240',
            'payment_method' => 'required|in:'.implode(',', array_keys(Order::PAYMENT_METHODS)),
            'delivery_day' => 'nullable|integer|min:0|max:14',
            'delivery_slot' => 'nullable|string|max:32',
            'card_message' => 'nullable|string|max:200',
            'note' => 'nullable|string|max:500',
            'promo_code' => 'nullable|string|max:40',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Giỏ hàng đang trống.',
            'items.min' => 'Giỏ hàng đang trống.',
            'items.*.product_id.distinct' => 'Một sản phẩm bị lặp lại trong giỏ hàng.',
            'items.*.quantity.min' => 'Số lượng mỗi sản phẩm tối thiểu là 1.',
            'customer_name.required' => 'Vui lòng nhập họ tên người nhận.',
            'customer_phone.required' => 'Vui lòng nhập số điện thoại người nhận.',
            'customer_phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'customer_email.email' => 'Email chưa đúng định dạng.',
            'address.required' => 'Vui lòng nhập địa chỉ giao hoa.',
            'payment_method.required' => 'Vui lòng chọn phương thức thanh toán.',
            'payment_method.in' => 'Phương thức thanh toán không hợp lệ.',
        ];
    }
}
