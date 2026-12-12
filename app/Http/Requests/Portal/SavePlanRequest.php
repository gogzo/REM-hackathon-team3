<?php

namespace App\Http\Requests\Portal;

use App\Enums\ProjectStatus;
use App\Models\Project;
use App\Services\PlanCalculator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Step one: distinct active categories whose percents add up to exactly 100.
 * Step two (optional): amounts for active projects of the chosen categories, at most each category's amount,
 * and never below the money REM is already using in a project.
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
        return [
            'allocations' => ['required', 'array', 'min:1', 'max:20'],
            'allocations.*.category_id' => [
                'required', 'integer', 'distinct',
                Rule::exists('categories', 'id')->where('is_active', true),
            ],
            'allocations.*.percent' => ['required', 'integer', 'between:1,100'],
            'projects' => ['sometimes', 'array', 'max:100'],
            'projects.*.project_id' => [
                'required', 'integer', 'distinct',
                Rule::exists('projects', 'id')->where('status', ProjectStatus::Active->value),
            ],
            'projects.*.amount' => ['required', 'integer', 'min:0', 'max:100000000'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $capital = (int) $this->user()->capital;
                if ($capital < 1000) {
                    $validator->errors()->add('capital', __('plan.no_capital'));

                    return;
                }

                $percents = collect($this->input('allocations'))->pluck('percent', 'category_id')->map(fn ($p) => (int) $p);
                $sum = $percents->sum();
                if ($sum !== 100) {
                    $validator->errors()->add('allocations', __('plan.sum_must_be_100', ['sum' => $sum]));
                }

                $this->checkProjects($validator, $capital, $percents->all());
            },
        ];
    }

    /** @param array<int, int> $percents category id => percent */
    private function checkProjects(Validator $validator, int $capital, array $percents): void
    {
        $amounts = collect($this->input('projects', []))->pluck('amount', 'project_id')->map(fn ($a) => (int) $a);
        $locked = $this->user()->investmentPlan?->lockedAmounts() ?? [];

        $ids = $amounts->keys()->merge(array_keys($locked))->unique();
        $projects = Project::whereIn('id', $ids)->get(['id', 'name', 'category_id'])->keyBy('id');
        $calculator = app(PlanCalculator::class);

        // Money already in use cannot be moved out of its project.
        foreach ($locked as $projectId => $lockedAmount) {
            if (($amounts[$projectId] ?? 0) < $lockedAmount) {
                $validator->errors()->add('projects', __('plan.locked_amount', [
                    'project' => $projects[$projectId]->name, 'amount' => $this->euro($lockedAmount),
                ]));
            }
        }

        $perCategory = [];
        foreach ($amounts as $projectId => $amount) {
            if ($amount === 0) {
                continue;
            }
            $categoryId = $projects[$projectId]->category_id;
            if (! isset($percents[$categoryId])) {
                $validator->errors()->add('projects', __('plan.project_not_in_plan', ['project' => $projects[$projectId]->name]));

                continue;
            }
            $perCategory[$categoryId] = ($perCategory[$categoryId] ?? 0) + $amount;
        }

        foreach ($perCategory as $categoryId => $total) {
            $budget = $calculator->amount($capital, $percents[$categoryId]);
            if ($total > $budget) {
                $validator->errors()->add('projects', __('plan.projects_over_budget', [
                    'total' => $this->euro($total), 'budget' => $this->euro($budget),
                ]));
            }
        }
    }

    private function euro(int $amount): string
    {
        $separator = app()->getLocale() === 'en' ? ',' : '.';

        return number_format($amount, 0, '', $separator).' €';
    }

    public function messages(): array
    {
        return [
            'allocations.*.category_id.distinct' => __('plan.duplicate_category'),
            'allocations.*.category_id.exists' => __('plan.inactive_category'),
            'allocations.required' => __('plan.choose_category'),
            'allocations.min' => __('plan.choose_category'),
            'projects.*.project_id.exists' => __('plan.project_closed'),
            'projects.*.project_id.distinct' => __('plan.project_closed'),
        ];
    }

    public function attributes(): array
    {
        return [
            'allocations.*.percent' => __('plan.allocation'),
            'projects.*.amount' => __('plan.project_amount'),
        ];
    }
}
