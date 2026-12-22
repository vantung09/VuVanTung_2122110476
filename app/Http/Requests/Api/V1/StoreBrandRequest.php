<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Brand;
use App\Support\Slug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class StoreBrandRequest extends FormRequest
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
            $this->merge(['slug' => Slug::unique(Brand::class, (string) $this->input('name'))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['required', 'string', 'max:120', 'unique:brands,slug'],
            'origin' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'logo' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'sort' => ['sometimes', 'integer', 'min:0', 'max:999'],
            'active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tên thương hiệu / nguồn hoa không được để trống.',
            'name.max' => 'Tên thương hiệu tối đa :max ký tự.',
            'slug.unique' => 'Đường dẫn (slug) thương hiệu này đã tồn tại.',
            'logo.regex' => 'Logo phải là đường dẫn bắt đầu bằng / hoặc link http(s)://.',
            'active.boolean' => 'Trường active chỉ nhận true/false.',
            'sort.integer' => 'Thứ tự (sort) phải là số nguyên.',
        ];
    }
}
