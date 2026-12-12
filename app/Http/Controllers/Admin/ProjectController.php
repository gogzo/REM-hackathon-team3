<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectRequest;
use App\Http\Resources\Admin\CategoryResource;
use App\Http\Resources\Admin\ProjectResource;
use App\Models\Category;
use App\Models\Project;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate(['status' => ['nullable', Rule::enum(ProjectStatus::class)]]);

        $projects = Project::query()
            ->with('category')
            ->withCount('updates')
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->orderBy('status')->orderBy('name')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/Projects/Index', [
            'projects' => ProjectResource::collection($projects),
            'filters' => ['status' => $filters['status'] ?? ''],
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Project::class);

        return Inertia::render('Admin/Projects/Form', ['project' => null, 'categories' => $this->categories()]);
    }

    public function store(ProjectRequest $request, Auditor $auditor): RedirectResponse
    {
        Gate::authorize('create', Project::class);
        $project = Project::create($request->validated());
        $auditor->log('project.created', $project, $request->validated());

        return to_route('admin.projects.edit', $project)->with('success', 'admin.saved');
    }

    public function edit(Project $project): Response
    {
        Gate::authorize('update', $project);

        return Inertia::render('Admin/Projects/Form', [
            'project' => ProjectResource::make($project->load('updates')),
            'categories' => $this->categories(),
        ]);
    }

    public function update(ProjectRequest $request, Project $project, Auditor $auditor): RedirectResponse
    {
        Gate::authorize('update', $project);

        $data = $request->validated() + ['actual_return' => null, 'completed_at' => null];
        $project->fill($data);
        $changes = $auditor->diff($project);
        $project->save();
        $auditor->log('project.updated', $project, $changes);

        return back()->with('success', 'admin.saved');
    }

    public function destroy(Project $project, Auditor $auditor): RedirectResponse
    {
        Gate::authorize('delete', $project);

        $auditor->log('project.deleted', $project, $project->only(['name', 'status', 'invested']));
        $project->delete();

        return to_route('admin.projects.index')->with('success', 'admin.deleted');
    }

    private function categories()
    {
        return CategoryResource::collection(Category::ordered()->get());
    }
}
