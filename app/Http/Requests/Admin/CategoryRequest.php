<?php

namespace App\Http\Requests\Admin;

use App\Enums\CategoryIcon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'slug' => ['required', 'string', 'max:64', 'alpha_dash:ascii', Rule::unique('categories', 'slug')->ignore($this->route('category')?->id)],
            'name_mk' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'short_mk' => ['required', 'string', 'max:64'],
            'short_en' => ['required', 'string', 'max:64'],
            'historical_return' => ['required', 'numeric', 'between:-100,999.99'],
            'icon' => ['required', Rule::enum(CategoryIcon::class)],
            'sort_order' => ['required', 'integer', 'between:0,65535'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
