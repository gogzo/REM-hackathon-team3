<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Create (temporary password required) or edit (password optional) an investor account.
 * Only REM opens accounts, and REM sets how much the investor invests (the capital).
 */
class InvestorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        $investor = $this->route('investor');

        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($investor?->id)],
            'locale' => ['required', Rule::in(config('portal.locales'))],
            'capital' => ['required', 'integer', 'min:1000', 'max:100000000'],
            'password' => [$investor ? 'nullable' : 'required', 'string', Password::min(8)],
        ];
    }
}
