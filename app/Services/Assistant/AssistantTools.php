<?php

namespace App\Services\Assistant;

use App\Enums\PlanStatus;
use App\Enums\ProjectStatus;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use App\Services\Auditor;
use App\Services\PlanCalculator;
use App\Services\PlanRules;
use Illuminate\Database\Eloquent\Builder;

/**
 * The assistant's tools. Every tool acts for the one investor this object was made for (the signed-in user):
 * no tool takes a user id or a plan id, so the model cannot reach another investor's data. Nothing here
 * saves a plan, changes the capital or the profile, or exposes REM's internal fields (admin_note,
 * reviewed_by, the audit log).
 *
 * Results are plain arrays; the caller sends them to the model as JSON. Actions for the browser (a link,
 * a pre-filled plan) are collected in actions().
 */
class AssistantTools
{
    private const PAGES = [
        'dashboard' => '/portal',
        'plan' => '/portal/plan',
        'projects' => '/portal/projects',
        'analytics' => '/portal/analytics',
        'profile' => '/portal/profile',
    ];

    /** @var list<array<string, mixed>> */
    private array $actions = [];

    public function __construct(
        private User $user,
        private PlanCalculator $calculator,
        private PlanRules $rules,
        private Auditor $auditor,
    ) {}

    /** Tool definitions for the Messages API (the PHP SDK takes camelCase keys). */
    public static function definitions(): array
    {
        $allocations = [
            'type' => 'array',
            'description' => 'One entry per category in the plan.',
            'items' => [
                'type' => 'object',
                'properties' => [
                    'category_id' => ['type' => 'integer', 'description' => 'Category id from list_categories or get_my_plan.'],
                    'percent' => ['type' => 'integer', 'description' => 'Whole percent, 1-100.'],
                ],
                'required' => ['category_id', 'percent'],
            ],
        ];
        $projects = [
            'type' => 'array',
            'description' => 'Optional step two: euros per active project. Leave out to keep none.',
            'items' => [
                'type' => 'object',
                'properties' => [
                    'project_id' => ['type' => 'integer'],
                    'amount' => ['type' => 'integer', 'description' => 'Whole euros.'],
                ],
                'required' => ['project_id', 'amount'],
            ],
        ];
        $none = ['type' => 'object', 'properties' => new \stdClass];

        return [
            [
                'name' => 'get_my_plan',
                'description' => "The signed-in investor's capital and plan: status, dates, allocations with euros and historical returns, simulated (weighted) return, amounts placed in projects, locked money and warnings (capital_changed, category_inactive, project_moved, project_completed). Call it before answering anything about the investor's own numbers.",
                'inputSchema' => $none,
            ],
            [
                'name' => 'list_categories',
                'description' => 'The categories REM currently offers, with id, slug, names and historical average return.',
                'inputSchema' => $none,
            ],
            [
                'name' => 'list_projects',
                'description' => "REM's projects with progress, target or actual return, and the investor's own amount in each (my_amount, my_locked).",
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => [
                        'status' => ['type' => 'string', 'enum' => ['active', 'completed']],
                        'category_slug' => ['type' => 'string'],
                        'query' => ['type' => 'string', 'description' => 'Search in name and location.'],
                        'limit' => ['type' => 'integer', 'description' => '1-30, default 10.'],
                    ],
                ],
            ],
            [
                'name' => 'get_project',
                'description' => "One project with its description, latest updates and the investor's own amount in it.",
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => ['project_id' => ['type' => 'integer']],
                    'required' => ['project_id'],
                ],
            ],
            [
                'name' => 'get_latest_updates',
                'description' => 'The latest project news, newest first.',
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => [
                        'limit' => ['type' => 'integer', 'description' => '1-20, default 5.'],
                        'only_my_projects' => ['type' => 'boolean', 'description' => 'Only projects the investor has money in.'],
                    ],
                ],
            ],
            [
                'name' => 'simulate_plan',
                'description' => 'What-if: the figures a plan would have (percent and euros per category, simulated return) and the validation errors the plan page would show. Never saves anything.',
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => ['allocations' => $allocations, 'projects' => $projects],
                    'required' => ['allocations'],
                ],
            ],
            [
                'name' => 'prepare_plan_draft',
                'description' => "Pre-fills the plan page in the investor's browser for them to review. Never sends the plan. Use only with values the investor chose or confirmed.",
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => ['allocations' => $allocations, 'projects' => $projects],
                    'required' => ['allocations'],
                ],
            ],
            [
                'name' => 'open_page',
                'description' => 'Shows a button in the chat that opens a portal page (or one project).',
                'inputSchema' => [
                    'type' => 'object',
                    'properties' => [
                        'page' => ['type' => 'string', 'enum' => array_keys(self::PAGES)],
                        'project_id' => ['type' => 'integer', 'description' => 'With page "projects": open this project.'],
                    ],
                    'required' => ['page'],
                ],
            ],
        ];
    }

    /** Runs one tool. Unknown tools and bad input come back as ['error' => ...], never as an exception. */
    public function run(string $name, array $input): array
    {
        return match ($name) {
            'get_my_plan' => $this->getMyPlan(),
            'list_categories' => $this->listCategories(),
            'list_projects' => $this->listProjects($input),
            'get_project' => $this->getProject($input),
            'get_latest_updates' => $this->latestUpdates($input),
            'simulate_plan' => $this->simulate($input),
            'prepare_plan_draft' => $this->prepareDraft($input),
            'open_page' => $this->openPage($input),
            default => ['error' => "Unknown tool {$name}."],
        };
    }

    /** @return list<array<string, mixed>> */
    public function actions(): array
    {
        return $this->actions;
    }

    private function plan(): ?InvestmentPlan
    {
        return $this->user->investmentPlan()->with(['allocations.category', 'projects.project.category'])->first();
    }

    private function getMyPlan(): array
    {
        $plan = $this->plan();
        $capital = $this->user->capital;

        if (! $plan) {
            return ['capital' => $capital, 'status' => 'none', 'allocations' => [], 'projects' => [], 'locked' => [], 'warnings' => []];
        }

        $summary = $this->calculator->forPlan($plan);
        $rows = collect($summary['rows'])->keyBy('category_id');
        $locked = $plan->lockedAmounts();
        $planned = $plan->allocations->pluck('category_id')->all();

        $warnings = [];
        if ($plan->status !== PlanStatus::Draft && $capital && $plan->capital !== $capital) {
            $warnings[] = ['type' => 'capital_changed', 'plan_capital' => $plan->capital, 'current_capital' => $capital];
        }
        foreach ($plan->allocations as $a) {
            if (! $a->category->is_active) {
                $warnings[] = ['type' => 'category_inactive', 'category_id' => $a->category_id, 'name_en' => $a->category->name_en];
            }
        }
        foreach ($plan->projects as $p) {
            if ($p->project->status === ProjectStatus::Completed) {
                $warnings[] = ['type' => 'project_completed', 'project_id' => $p->project_id, 'name' => $p->project->name];
            } elseif (isset($locked[$p->project_id]) && ! in_array($p->project->category_id, $planned, true)) {
                $warnings[] = ['type' => 'project_moved', 'project_id' => $p->project_id, 'name' => $p->project->name, 'new_category_id' => $p->project->category_id];
            }
        }

        return [
            'capital' => $capital,
            'plan_capital' => $plan->capital,
            'status' => $plan->status->value,
            'submitted_at' => $plan->submitted_at?->toDateString(),
            'reviewed_at' => $plan->reviewed_at?->toDateString(),
            'total_percent' => $summary['total_percent'],
            'weighted_return' => $summary['weighted_return'],
            'allocations' => $plan->allocations->sortByDesc('percent')->map(fn ($a) => [
                'category_id' => $a->category_id,
                'category' => $this->categoryName($a->category),
                'percent' => $a->percent,
                'amount' => $rows[$a->category_id]['amount'],
                'contribution' => $rows[$a->category_id]['contribution'],
                'historical_return' => (float) $a->category->historical_return,
                'category_active' => (bool) $a->category->is_active,
            ])->values()->all(),
            'projects' => $plan->projects->sortByDesc('amount')->map(fn ($p) => [
                'project_id' => $p->project_id,
                'name' => $p->project->name,
                'category_id' => $p->project->category_id,
                'amount' => $p->amount,
                'status' => $p->project->status->value,
                'funds_in_use' => $p->project->funds_in_use,
                'locked' => isset($locked[$p->project_id]),
            ])->values()->all(),
            'locked' => (object) $locked,
            'warnings' => $warnings,
        ];
    }

    private function listCategories(): array
    {
        return ['categories' => Category::active()->ordered()->get()->map(fn ($c) => collect(CategoryResource::make($c)->resolve())->except('icon')->all())->all()];
    }

    private function listProjects(array $input): array
    {
        $status = ProjectStatus::tryFrom((string) ($input['status'] ?? ''));
        $limit = max(1, min(30, (int) ($input['limit'] ?? 10)));
        $term = trim((string) ($input['query'] ?? ''));

        $projects = Project::query()
            ->with('category')
            ->when($status, fn (Builder $q) => $q->status($status))
            ->when($input['category_slug'] ?? null, fn (Builder $q, $slug) => $q->whereRelation('category', 'slug', (string) $slug))
            ->when($term !== '', fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->where('name', 'like', '%'.addcslashes($term, '%_\\').'%')
                ->orWhere('location_mk', 'like', '%'.addcslashes($term, '%_\\').'%')
                ->orWhere('location_en', 'like', '%'.addcslashes($term, '%_\\').'%')))
            ->orderBy('status')
            ->orderByDesc('progress')
            ->limit($limit)
            ->get();

        [$mine, $locked] = $this->myAmounts();

        return ['projects' => $projects->map(fn (Project $p) => $this->projectRow($p, $mine, $locked))->all()];
    }

    private function getProject(array $input): array
    {
        $project = Project::with(['category', 'updates' => fn ($q) => $q->limit(5)])->find((int) ($input['project_id'] ?? 0));
        if (! $project) {
            return ['error' => 'No project with this id.'];
        }

        [$mine, $locked] = $this->myAmounts();

        return [
            ...$this->projectRow($project, $mine, $locked),
            'description_mk' => $project->description_mk,
            'description_en' => $project->description_en,
            'updates' => $project->updates->map(fn ($u) => $this->updateRow($u))->all(),
        ];
    }

    private function latestUpdates(array $input): array
    {
        $limit = max(1, min(20, (int) ($input['limit'] ?? 5)));
        [$mine] = $this->myAmounts();

        $updates = ProjectUpdate::with('project:id,name')
            ->when(! empty($input['only_my_projects']), fn (Builder $q) => $q->whereIn('project_id', array_keys($mine)))
            ->latest('published_at')
            ->limit($limit)
            ->get();

        return ['updates' => $updates->map(fn ($u) => [
            'project_id' => $u->project_id,
            'project_name' => $u->project?->name,
            'has_my_money' => isset($mine[$u->project_id]),
            ...$this->updateRow($u),
        ])->all()];
    }

    private function simulate(array $input): array
    {
        [$allocations, $projects] = $this->planInput($input);
        $categories = Category::whereIn('id', array_column($allocations, 'category_id'))->get()->keyBy('id');
        $capital = (int) $this->user->capital;

        // Figures for the categories that exist; anything else shows up in validation_errors.
        $known = array_values(array_filter($allocations, fn ($a) => isset($categories[$a['category_id']])));
        $summary = $this->calculator->calculate($capital, array_map(fn ($a) => [
            'category_id' => $a['category_id'],
            'percent' => $a['percent'],
            'historical_return' => (float) $categories[$a['category_id']]->historical_return,
        ], $known));

        $rows = array_map(fn ($row) => [...$row, 'category' => $this->categoryName($categories[$row['category_id']])], $summary['rows']);
        $largest = collect($rows)->sortByDesc('percent')->first();

        return [
            'capital' => $capital,
            'rows' => $rows,
            'total_percent' => $summary['total_percent'],
            'total_amount' => $summary['total_amount'],
            'weighted_return' => $summary['weighted_return'],
            'largest_category_percent' => $largest['percent'] ?? 0,
            'projects_total' => array_sum(array_column($projects, 'amount')),
            'validation_errors' => $this->rules->errors($this->user, $allocations, $projects),
            'saved' => false,
        ];
    }

    private function prepareDraft(array $input): array
    {
        [$allocations, $projects] = $this->planInput($input);
        if ($allocations === []) {
            return ['error' => 'Give at least one category with a percent.'];
        }

        $errors = $this->rules->errors($this->user, $allocations, $projects);

        $this->actions[] = [
            'type' => 'draft',
            'allocations' => array_map(fn ($a) => ['category_id' => $a['category_id'], 'percent' => $a['percent']], $allocations),
            'projects' => $projects,
        ];

        $this->auditor->log('assistant.draft_prepared', $this->user->investmentPlan, [
            'allocations' => $allocations,
            'projects' => $projects,
        ]);

        return [
            'prefilled' => true,
            'sent' => false,
            'validation_errors' => $errors,
            'note' => 'The plan page is filled in for the investor to review. Nothing is sent until they press "Send the plan".',
        ];
    }

    private function openPage(array $input): array
    {
        $page = (string) ($input['page'] ?? '');
        if (! isset(self::PAGES[$page])) {
            return ['error' => 'Unknown page.'];
        }

        $href = self::PAGES[$page];
        $projectId = isset($input['project_id']) ? (int) $input['project_id'] : null;
        if ($projectId && $page === 'projects') {
            if (! Project::whereKey($projectId)->exists()) {
                return ['error' => 'No project with this id.'];
            }
            $href .= '/'.$projectId;
        }

        $this->actions[] = ['type' => 'link', 'page' => $page, 'href' => $href, 'project_id' => $page === 'projects' ? $projectId : null];

        return ['shown' => true, 'href' => $href];
    }

    /**
     * Normalises the model's plan input to the shape PlanRules expects. Only shape is fixed here; the rules
     * decide what is valid.
     *
     * @return array{0: list<array{category_id:int, percent:int}>, 1: list<array{project_id:int, amount:int}>}
     */
    private function planInput(array $input): array
    {
        $allocations = [];
        foreach (array_slice((array) ($input['allocations'] ?? []), 0, 20) as $a) {
            if (is_array($a) && isset($a['category_id'], $a['percent'])) {
                $allocations[] = ['category_id' => (int) $a['category_id'], 'percent' => (int) $a['percent']];
            }
        }

        $projects = [];
        foreach (array_slice((array) ($input['projects'] ?? []), 0, 100) as $p) {
            if (is_array($p) && isset($p['project_id'], $p['amount'])) {
                $projects[] = ['project_id' => (int) $p['project_id'], 'amount' => (int) $p['amount']];
            }
        }

        return [$allocations, $projects];
    }

    /** @return array{0: array<int, int>, 1: array<int, int>} project id => my amount, project id => locked amount */
    private function myAmounts(): array
    {
        $plan = $this->user->investmentPlan;
        if (! $plan) {
            return [[], []];
        }

        return [
            $plan->projects()->pluck('amount', 'project_id')->map(fn ($a) => (int) $a)->all(),
            $plan->lockedAmounts(),
        ];
    }

    private function projectRow(Project $p, array $mine, array $locked): array
    {
        return [
            'id' => $p->id,
            'name' => $p->name,
            'location_mk' => $p->location_mk,
            'location_en' => $p->location_en,
            'category' => $p->category ? $this->categoryName($p->category) : null,
            'status' => $p->status->value,
            'progress' => $p->progress,
            'invested' => $p->invested,
            'target_value' => $p->target_value,
            'target_return' => $p->target_return,
            'actual_return' => $p->actual_return,
            'realized_value' => $p->realizedValue(),
            'funds_in_use' => $p->funds_in_use,
            'completed_at' => $p->completed_at?->toDateString(),
            'my_amount' => $mine[$p->id] ?? 0,
            'my_locked' => $locked[$p->id] ?? 0,
        ];
    }

    private function updateRow(ProjectUpdate $u): array
    {
        return [
            'title_mk' => $u->title_mk,
            'title_en' => $u->title_en,
            'body_mk' => $u->body_mk,
            'body_en' => $u->body_en,
            'published_at' => $u->published_at->toDateString(),
        ];
    }

    private function categoryName(Category $c): array
    {
        return ['id' => $c->id, 'slug' => $c->slug, 'name_mk' => $c->name_mk, 'name_en' => $c->name_en];
    }
}
