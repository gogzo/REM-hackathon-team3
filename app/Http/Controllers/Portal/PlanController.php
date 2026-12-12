<?php

namespace App\Http\Controllers\Portal;

use App\Enums\PlanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Portal\SavePlanRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\PlanResource;
use App\Models\Category;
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
        $plan = $request->user()->investmentPlan()->with('allocations.category')->first();

        return Inertia::render('Portal/Investments', [
            'categories' => CategoryResource::collection(Category::active()->ordered()->get()),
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

        DB::transaction(function () use ($plan, $data, $auditor) {
            $plan->fill(['capital' => $data['capital']]);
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

            $auditor->log('plan.submitted', $plan, [
                'capital' => $data['capital'],
                'allocations' => $data['allocations'],
            ]);
        });

        // The page shows its own confirmation banner, so no toast here.
        return to_route('portal.plan.edit');
    }
}
