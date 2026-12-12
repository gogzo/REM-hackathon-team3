<?php

namespace App\Http\Requests\Portal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Always the signed-in user's own profile.
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'locale' => ['required', Rule::in(config('portal.locales'))],
            'is_public' => ['required', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return ['name' => __('profile.name'), 'locale' => __('profile.language')];
    }
}
