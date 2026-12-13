<?php

namespace App\Http\Requests\Portal;

use App\Services\PlanRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * The rules themselves live in PlanRules, which the assistant's what-if tools share.
 *
 * The capital is not taken from the request: REM sets it on the investor's account.
 * The user is never taken from the request either: the controller always saves to auth()->user().
 */
class SavePlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Route middleware already limits this to investors; the plan is always the caller's own.
    }

    public function rules(): array
    {
        return app(PlanRules::class)->rules();
    }

    public function after(): array
    {
        return [
            fn (Validator $validator) => app(PlanRules::class)->check(
                $validator,
                $this->user(),
                (array) $this->input('allocations', []),
                (array) $this->input('projects', []),
            ),
        ];
    }

    public function messages(): array
    {
        return app(PlanRules::class)->messages();
    }

    public function attributes(): array
    {
        return app(PlanRules::class)->attributes();
    }
}
