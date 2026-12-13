<?php

namespace App\Services;

use App\Enums\ProjectStatus;
use App\Models\Project;
use App\Models\User;
use Illuminate\Support\Facades\Validator as ValidatorFactory;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * The rules a plan must meet before it can be sent. SavePlanRequest (the real save) and the assistant's
 * simulate_plan / prepare_plan_draft tools use this one class, so they can never disagree.
 *
 * Step one: distinct active categories whose percents add up to exactly 100.
 * Step two (optional): amounts for active projects of the chosen categories, at most each category's amount,
 * and never below the money REM is already using in a project.
 */
class PlanRules
{
    public function __construct(private PlanCalculator $calculator) {}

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

    /**
     * The checks that need the investor: capital set, 100% in total, money in use kept, projects inside
     * their category's amount. Runs only when the field rules passed.
     */
    public function check(Validator $validator, User $user, array $allocations, array $projects): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $capital = (int) $user->capital;
        if ($capital < 1000) {
            $validator->errors()->add('capital', __('plan.no_capital'));

            return;
        }

        $percents = collect($allocations)->pluck('percent', 'category_id')->map(fn ($p) => (int) $p);
        $sum = $percents->sum();
        if ($sum !== 100) {
            $validator->errors()->add('allocations', __('plan.sum_must_be_100', ['sum' => $sum]));
        }

        $this->checkProjects($validator, $user, $capital, $percents->all(), $projects);
    }

    /**
     * Validates a plan without saving it. Returns the same messages the plan page would show; empty = valid.
     *
     * @return list<string>
     */
    public function errors(User $user, array $allocations, array $projects = []): array
    {
        $data = ['allocations' => $allocations, 'projects' => $projects];
        $validator = ValidatorFactory::make($data, $this->rules(), $this->messages(), $this->attributes());
        $validator->after(fn (Validator $v) => $this->check($v, $user, $allocations, $projects));

        return array_values(array_unique($validator->errors()->all()));
    }

    /** @param array<int, int> $percents category id => percent */
    private function checkProjects(Validator $validator, User $user, int $capital, array $percents, array $projects): void
    {
        $amounts = collect($projects)->pluck('amount', 'project_id')->map(fn ($a) => (int) $a);
        $locked = $user->investmentPlan?->lockedAmounts() ?? [];

        $ids = $amounts->keys()->merge(array_keys($locked))->unique();
        $models = Project::whereIn('id', $ids)->get(['id', 'name', 'category_id'])->keyBy('id');

        // Money already in use cannot be moved out of its project.
        foreach ($locked as $projectId => $lockedAmount) {
            if (($amounts[$projectId] ?? 0) < $lockedAmount) {
                $validator->errors()->add('projects', __('plan.locked_amount', [
                    'project' => $models[$projectId]->name, 'amount' => $this->euro($lockedAmount),
                ]));
            }
        }

        $perCategory = [];
        foreach ($amounts as $projectId => $amount) {
            if ($amount === 0) {
                continue;
            }
            $categoryId = $models[$projectId]->category_id;
            if (! isset($percents[$categoryId])) {
                $validator->errors()->add('projects', __('plan.project_not_in_plan', ['project' => $models[$projectId]->name]));

                continue;
            }
            $perCategory[$categoryId] = ($perCategory[$categoryId] ?? 0) + $amount;
        }

        foreach ($perCategory as $categoryId => $total) {
            $budget = $this->calculator->amount($capital, $percents[$categoryId]);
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
}
