<?php

namespace App\Http\Controllers\Portal;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProjectResource;
use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Project::class);

        $filters = $request->validate([
            'status' => ['nullable', Rule::enum(ProjectStatus::class)],
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:64'],
        ]);
        $status = ProjectStatus::tryFrom($filters['status'] ?? '') ?? ProjectStatus::Active;

        // Search and category apply to both tabs, so the tab counts match what each tab will show.
        $base = Project::query()
            ->when($filters['q'] ?? null, fn (Builder $q, string $term) => $q->where(fn (Builder $q) => $q
                ->where('name', 'like', '%'.addcslashes($term, '%_\\').'%')
                ->orWhere('location_mk', 'like', '%'.addcslashes($term, '%_\\').'%')
                ->orWhere('location_en', 'like', '%'.addcslashes($term, '%_\\').'%')))
            ->when($filters['category'] ?? null, fn (Builder $q, string $slug) => $q->whereRelation('category', 'slug', $slug));

        $counts = (clone $base)->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        $projects = (clone $base)
            ->with('category')
            ->status($status)
            ->orderByRaw($status === ProjectStatus::Completed ? 'completed_at desc' : 'progress desc')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Portal/Projects', [
            'projects' => ProjectResource::collection($projects),
            'categories' => CategoryResource::collection(Category::ordered()->get()),
            'filters' => ['status' => $status->value, 'q' => $filters['q'] ?? '', 'category' => $filters['category'] ?? ''],
            'counts' => [
                'active' => (int) ($counts[ProjectStatus::Active->value] ?? 0),
                'completed' => (int) ($counts[ProjectStatus::Completed->value] ?? 0),
            ],
        ]);
    }

    public function show(Project $project): Response
    {
        Gate::authorize('view', $project);

        // The signed-in investor's own amount in this project (step two of the plan), and whether it is locked.
        $plan = request()->user()->investmentPlan;
        $mine = $plan?->projects()->where('project_id', $project->id)->value('amount');

        return Inertia::render('Portal/ProjectShow', [
            'project' => ProjectResource::make($project->load(['category', 'updates'])),
            'mine' => $mine ? ['amount' => (int) $mine, 'locked' => isset($plan->lockedAmounts()[$project->id])] : null,
        ]);
    }
}
