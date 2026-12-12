<?php

namespace App\Http\Requests\Portal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Capital ≥ 1000 €, each percent 1–100, distinct active categories, and the percents add up to exactly 100.
 * The user is never taken from the request: the controller always saves to auth()->user().
 */
class SavePlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Route middleware already limits this to investors; the plan is always the caller's own.
    }

    public function rules(): array
    {
        return [
            'capital' => ['required', 'integer', 'min:1000', 'max:100000000'],
            'allocations' => ['required', 'array', 'min:1', 'max:20'],
            'allocations.*.category_id' => [
                'required', 'integer', 'distinct',
                Rule::exists('categories', 'id')->where('is_active', true),
            ],
            'allocations.*.percent' => ['required', 'integer', 'between:1,100'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }
                $sum = collect($this->input('allocations'))->sum('percent');
                if ($sum !== 100) {
                    $validator->errors()->add('allocations', __('plan.sum_must_be_100', ['sum' => $sum]));
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'allocations.*.category_id.distinct' => __('plan.duplicate_category'),
            'allocations.*.category_id.exists' => __('plan.inactive_category'),
            'allocations.required' => __('plan.choose_category'),
            'allocations.min' => __('plan.choose_category'),
        ];
    }

    public function attributes(): array
    {
        return [
            'capital' => __('plan.capital'),
            'allocations.*.percent' => __('plan.allocation'),
        ];
    }
}
