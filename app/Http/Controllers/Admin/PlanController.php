<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReviewPlanRequest;
use App\Http\Resources\Admin\PlanResource;
use App\Models\InvestmentPlan;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', InvestmentPlan::class);
        $filters = $request->validate(['status' => ['nullable', Rule::enum(PlanStatus::class)]]);

        $plans = InvestmentPlan::query()
            ->with(['user:id,name,email', 'allocations.category'])
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->whereNotNull('submitted_at')
            ->latest('submitted_at')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/Plans/Index', [
            'plans' => PlanResource::collection($plans),
            'filters' => ['status' => $filters['status'] ?? ''],
        ]);
    }

    public function show(InvestmentPlan $plan): Response
    {
        Gate::authorize('view', $plan);

        return Inertia::render('Admin/Plans/Show', [
            'plan' => PlanResource::make($plan->load(['user:id,name,email', 'allocations.category', 'projects.project', 'reviewer:id,name'])),
        ]);
    }

    public function review(ReviewPlanRequest $request, InvestmentPlan $plan, Auditor $auditor): RedirectResponse
    {
        $plan->forceFill([
            'status' => PlanStatus::Reviewed,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
            'admin_note' => $request->validated('admin_note'),
        ]);
        $changes = $auditor->diff($plan);
        $plan->save();
        $auditor->log('plan.reviewed', $plan, $changes);

        return back()->with('success', 'admin.plans.reviewed');
    }
}
