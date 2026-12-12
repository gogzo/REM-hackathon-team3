<?php

namespace App\Http\Resources\Admin;

use App\Http\Resources\CategoryResource;
use App\Services\PlanCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A submitted plan as REM administrators see it. Expects user and allocations.category loaded
 * (and reviewer for the detail page).
 *
 * @mixin \App\Models\InvestmentPlan
 */
class PlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $summary = app(PlanCalculator::class)->forPlan($this->resource);
        $rows = collect($summary['rows'])->keyBy('category_id');

        return [
            'id' => $this->id,
            'investor' => ['id' => $this->user->id, 'name' => $this->user->name, 'email' => $this->user->email],
            'capital' => $this->capital,
            'status' => $this->status->value,
            'submitted_at' => $this->submitted_at?->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'reviewer' => $this->whenLoaded('reviewer', fn () => $this->reviewer?->name),
            'admin_note' => $this->admin_note,
            'weighted_return' => $summary['weighted_return'],
            'allocations' => $this->allocations->sortByDesc('percent')->map(fn ($a) => [
                'category' => CategoryResource::make($a->category)->resolve(),
                'percent' => $a->percent,
                'amount' => $rows[$a->category_id]['amount'],
                'contribution' => $rows[$a->category_id]['contribution'],
            ])->values(),
            'projects' => $this->whenLoaded('projects', fn () => $this->projects->sortByDesc('amount')->map(fn ($p) => [
                'id' => $p->project_id,
                'name' => $p->project->name,
                'category_id' => $p->project->category_id,
                'status' => $p->project->status->value,
                'funds_in_use' => $p->project->funds_in_use,
                'amount' => $p->amount,
            ])->values()),
        ];
    }
}
