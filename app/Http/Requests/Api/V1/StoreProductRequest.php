<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Bouquet;
use App\Support\Slug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // only admins reach this route (auth:sanctum + role:admin)
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('slug')) {
            $this->merge(['slug' => Str::slug((string) $this->input('slug'))]);
        } elseif ($this->filled('name')) {
            $this->merge(['slug' => Slug::unique(Bouquet::class, (string) $this->input('name'))]);
        }

        if (! $this->filled('sku')) {
            $this->merge(['sku' => 'TF-'.strtoupper(Str::random(6))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->withoutTrashed()],
            'brand_id' => ['required', 'integer', 'exists:brands,id'],
            'name' => ['required', 'string', 'max:140'],
            'slug' => ['required', 'string', 'max:150', 'unique:bouquets,slug'],
            'sku' => ['required', 'string', 'max:40', 'unique:bouquets,sku'],
            'flowers' => ['required', 'string', 'max:220'],
            'description' => ['nullable', 'string', 'max:4000'],
            'price' => ['required', 'integer', 'min:10000', 'max:100000000'],
            'sale_price' => ['nullable', 'integer', 'min:0', 'lt:price'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'image' => ['required', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'is_new' => ['sometimes', 'boolean'],
            'on_rack' => ['sometimes', 'boolean'],
            'active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category_id.required' => 'Vui lòng chọn danh mục (category_id).',
            'category_id.exists' => 'Danh mục không tồn tại.',
            'brand_id.required' => 'Vui lòng chọn thương hiệu / nguồn hoa (brand_id).',
            'brand_id.exists' => 'Thương hiệu không tồn tại.',
            'name.required' => 'Tên sản phẩm không được để trống.',
            'name.max' => 'Tên sản phẩm tối đa :max ký tự.',
            'slug.unique' => 'Đường dẫn (slug) sản phẩm này đã tồn tại.',
            'sku.unique' => 'Mã SKU này đã được dùng cho sản phẩm khác.',
            'flowers.required' => 'Vui lòng nhập thành phần hoa chính (flowers).',
            'price.required' => 'Vui lòng nhập giá bán.',
            'price.integer' => 'Giá bán phải là số nguyên (đơn vị: đồng).',
            'price.min' => 'Giá bán tối thiểu :min đồng.',
            'sale_price.lt' => 'Giá khuyến mãi phải nhỏ hơn giá gốc.',
            'stock.required' => 'Vui lòng nhập số lượng tồn kho.',
            'stock.min' => 'Tồn kho không được âm.',
            'image.required' => 'Vui lòng nhập đường dẫn hình ảnh sản phẩm.',
            'image.regex' => 'Ảnh phải là đường dẫn bắt đầu bằng / hoặc link http(s)://.',
        ];
    }
}
