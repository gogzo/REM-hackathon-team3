<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectUpdateRequest;
use App\Http\Resources\ProjectUpdateResource;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Project updates, nested under their project (scoped bindings: an update must belong to the project in the URL). */
class ProjectUpdateController extends Controller
{
    public function create(Project $project): Response
    {
        return Inertia::render('Admin/ProjectUpdates/Form', ['project' => $project->only('id', 'name'), 'update' => null]);
    }

    public function store(ProjectUpdateRequest $request, Project $project, Auditor $auditor): RedirectResponse
    {
        $update = $project->updates()->create($request->validated());
        $auditor->log('project_update.created', $update, ['project_id' => $project->id] + $request->validated());

        return to_route('admin.projects.edit', $project)->with('success', 'admin.saved');
    }

    public function edit(Project $project, ProjectUpdate $update): Response
    {
        return Inertia::render('Admin/ProjectUpdates/Form', [
            'project' => $project->only('id', 'name'),
            'update' => ProjectUpdateResource::make($update),
        ]);
    }

    public function update(ProjectUpdateRequest $request, Project $project, ProjectUpdate $update, Auditor $auditor): RedirectResponse
    {
        $update->fill($request->validated());
        $changes = $auditor->diff($update);
        $update->save();
        $auditor->log('project_update.updated', $update, $changes);

        return to_route('admin.projects.edit', $project)->with('success', 'admin.saved');
    }

    public function destroy(Project $project, ProjectUpdate $update, Auditor $auditor): RedirectResponse
    {
        $auditor->log('project_update.deleted', $update, $update->only(['project_id', 'title_mk', 'title_en']));
        $update->delete();

        return to_route('admin.projects.edit', $project)->with('success', 'admin.deleted');
    }
}
