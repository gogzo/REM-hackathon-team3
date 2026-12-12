<?php

namespace App\Http\Resources;

use App\Services\PlanCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The signed-in investor's own plan. Expects allocations.category loaded.
 *
 * @mixin \App\Models\InvestmentPlan
 */
class PlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'capital' => $this->capital,
            'status' => $this->status->value,
            'submitted_at' => $this->submitted_at?->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'allocations' => $this->allocations->map(fn ($a) => [
                'category_id' => $a->category_id,
                'percent' => $a->percent,
            ])->values(),
            'summary' => app(PlanCalculator::class)->forPlan($this->resource),
        ];
    }
}
