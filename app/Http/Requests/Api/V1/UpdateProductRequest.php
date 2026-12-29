<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Bouquet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * PUT and PATCH: only the fields sent are validated and changed.
 */
class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('slug')) {
            $this->merge(['slug' => Str::slug((string) $this->input('slug'))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'category_id' => ['sometimes', 'required', 'integer', Rule::exists('categories', 'id')->withoutTrashed()],
            'brand_id' => ['sometimes', 'required', 'integer', 'exists:brands,id'],
            'name' => ['sometimes', 'required', 'string', 'max:140'],
            'slug' => ['sometimes', 'required', 'string', 'max:150', Rule::unique('bouquets', 'slug')->ignore($product)],
            'sku' => ['sometimes', 'required', 'string', 'max:40', Rule::unique('bouquets', 'sku')->ignore($product)],
            'flowers' => ['sometimes', 'required', 'string', 'max:220'],
            'description' => ['sometimes', 'nullable', 'string', 'max:4000'],
            'price' => ['sometimes', 'required', 'integer', 'min:10000', 'max:100000000'],
            'sale_price' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0', 'max:100000'],
            'image' => ['sometimes', 'required', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'is_new' => ['sometimes', 'boolean'],
            'on_rack' => ['sometimes', 'boolean'],
            'active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * The sale price must stay below the price, also when a PATCH sends only one of the two.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->hasAny(['price', 'sale_price'])) {
                    return;
                }
                /** @var Bouquet $product */
                $product = $this->route('product');
                $price = (int) $this->input('price', $product->price);
                $sale = $this->has('sale_price') ? $this->input('sale_price') : $product->sale_price;
                if ($sale !== null && $sale !== '' && (int) $sale >= $price) {
                    $validator->errors()->add('sale_price', 'Giá khuyến mãi phải nhỏ hơn giá gốc.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return (new StoreProductRequest)->messages();
    }
}
