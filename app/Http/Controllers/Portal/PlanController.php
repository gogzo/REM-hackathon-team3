<?php

namespace App\Http\Controllers\Portal;

use App\Enums\PlanStatus;
use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Portal\SavePlanRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\PlanResource;
use App\Http\Resources\ProjectResource;
use App\Models\Category;
use App\Models\Project;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $plan = $user->investmentPlan()->with(['allocations.category', 'projects.project'])->first();
        $categories = Category::active()->ordered()->get();

        return Inertia::render('Portal/Investments', [
            // Set by REM on the investor's account; the investor only reads it.
            'capital' => $user->capital,
            'categories' => CategoryResource::collection($categories),
            // Step two offers every project that is not completed yet.
            'projects' => ProjectResource::collection(
                Project::openForPlans()->whereIn('category_id', $categories->pluck('id'))->orderBy('name')->get()
            ),
            'plan' => $plan ? PlanResource::make($plan) : null,
        ]);
    }

    /** Saving (again) always (re-)submits the plan to REM for review. Nothing is executed and no money moves. */
    public function update(SavePlanRequest $request, Auditor $auditor): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validated();

        // Always the caller's own plan; the relation sets user_id, it is never taken from the request.
        $plan = $user->investmentPlan()->firstOrNew();
        if ($plan->exists) {
            Gate::authorize('update', $plan);
        }

        $projects = collect($data['projects'] ?? [])
            ->filter(fn ($p) => $p['amount'] > 0)
            ->map(fn ($p) => ['project_id' => $p['project_id'], 'amount' => $p['amount']])
            ->values();

        DB::transaction(function () use ($plan, $data, $projects, $user, $auditor) {
            // The capital is a snapshot of what REM set on the account when the plan was sent.
            $plan->fill(['capital' => $user->capital]);
            $plan->forceFill([
                'status' => PlanStatus::Submitted,
                'submitted_at' => now(),
                'reviewed_at' => null,
                'reviewed_by' => null,
            ])->save();

            $plan->allocations()->delete();
            $plan->allocations()->createMany(collect($data['allocations'])->map(fn ($a) => [
                'category_id' => $a['category_id'],
                'percent' => $a['percent'],
            ]));

            // Step two is replaced for active projects only; completed projects stay as history.
            $plan->projects()->whereHas('project', fn ($q) => $q->where('status', ProjectStatus::Active))->delete();
            $plan->projects()->createMany($projects);

            $auditor->log('plan.submitted', $plan, [
                'capital' => $user->capital,
                'allocations' => $data['allocations'],
                'projects' => $projects->all(),
            ]);
        });

        // The page shows its own confirmation banner, so no toast here.
        return to_route('portal.plan.edit');
    }
}
