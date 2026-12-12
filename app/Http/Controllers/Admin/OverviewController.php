<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanStatus;
use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    public function __invoke(): Response
    {
        $projects = Project::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Admin/Overview', [
            'counts' => [
                'investors' => User::investors()->count(),
                'active_projects' => (int) ($projects[ProjectStatus::Active->value] ?? 0),
                'completed_projects' => (int) ($projects[ProjectStatus::Completed->value] ?? 0),
                'plans_awaiting_review' => InvestmentPlan::where('status', PlanStatus::Submitted)->count(),
            ],
        ]);
    }
}
