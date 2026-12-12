<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\AuditLogResource;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Read-only. There are no routes that change or delete audit rows. */
class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'user' => ['nullable', 'integer'],
            'action' => ['nullable', 'string', 'max:64'],
        ]);

        $logs = AuditLog::query()
            ->with([
                'user:id,name,email',
                'auditable' => fn (MorphTo $morph) => $morph->morphWith([InvestmentPlan::class => ['user:id,name']]),
            ])
            ->when($filters['user'] ?? null, fn ($q, $id) => $q->where('user_id', $id))
            ->when($filters['action'] ?? null, fn ($q, $action) => $q->where('action', $action))
            ->latest('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/AuditLog/Index', [
            'logs' => AuditLogResource::collection($logs),
            'filters' => ['user' => (string) ($filters['user'] ?? ''), 'action' => $filters['action'] ?? ''],
            'users' => User::whereIn('id', AuditLog::select('user_id')->whereNotNull('user_id')->distinct())->orderBy('name')->get(['id', 'name']),
            'actions' => AuditLog::query()->distinct()->orderBy('action')->pluck('action'),
            // To show the ids inside logged changes (a plan's categories and projects) as names.
            'names' => [
                'categories' => Category::query()->get(['id', 'name_mk', 'name_en', 'slug'])->keyBy('id'),
                'projects' => Project::query()->pluck('name', 'id'),
            ],
        ]);
    }
}
