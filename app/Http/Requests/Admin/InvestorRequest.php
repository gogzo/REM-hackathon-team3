<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Validator;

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

    /**
     * The capital must still cover the money the investor's plan already has in use: each category with locked
     * money needs at least locked × 100 / capital percent, and those minimums together cannot pass 100%.
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $investor = $this->route('investor');
                $plan = $investor?->investmentPlan;
                if ($validator->errors()->has('capital') || ! $plan) {
                    return;
                }

                $locked = $plan->lockedAmounts();
                if (! $locked) {
                    return;
                }

                $capital = (int) $this->input('capital');
                $perCategory = $plan->projects()->with('project:id,category_id')->get()
                    ->filter(fn ($p) => isset($locked[$p->project_id]))
                    ->groupBy(fn ($p) => $p->project->category_id)
                    ->map(fn ($rows) => $rows->sum(fn ($p) => $locked[$p->project_id]));
                $needed = $perCategory->sum(fn ($sum) => (int) ceil($sum * 100 / $capital));

                if ($needed > 100) {
                    $total = number_format(array_sum($locked), 0, '', app()->getLocale() === 'en' ? ',' : '.');
                    $validator->errors()->add('capital', __('admin.investors.capital_below_locked', ['amount' => $total.' €']));
                }
            },
        ];
    }
}
