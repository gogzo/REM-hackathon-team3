<?php

namespace App\Http\Controllers\Portal;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\PlanResource;
use App\Http\Resources\ProjectUpdateResource;
use App\Models\Project;
use App\Models\ProjectUpdate;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $plan = $request->user()->investmentPlan()->with(['allocations.category', 'projects.project'])->first();

        $counts = Project::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Portal/Dashboard', [
            'plan' => $plan ? PlanResource::make($plan) : null,
            'capital' => $request->user()->capital,
            'stats' => [
                'active' => (int) ($counts[ProjectStatus::Active->value] ?? 0),
                'completed' => (int) ($counts[ProjectStatus::Completed->value] ?? 0),
                'demo_profit' => Project::demoProfit(),
            ],
            'updates' => ProjectUpdateResource::collection(
                ProjectUpdate::with('project:id,name')->latest('published_at')->limit(5)->get()
            ),
        ]);
    }
}
