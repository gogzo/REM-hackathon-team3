<?php

namespace App\Http\Resources;

use App\Services\PlanCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The signed-in investor's own plan, with the server-computed figures. Expects allocations.category loaded.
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
            'capital' => $this->capital,
            'status' => $this->status->value,
            'submitted_at' => $this->submitted_at?->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'total_percent' => $summary['total_percent'],
            'total_amount' => $summary['total_amount'],
            'weighted_return' => $summary['weighted_return'],
            'allocations' => $this->allocations
                ->sortByDesc('percent')
                ->map(fn ($a) => [
                    'category_id' => $a->category_id,
                    'percent' => $a->percent,
                    'amount' => $rows[$a->category_id]['amount'],
                    'contribution' => $rows[$a->category_id]['contribution'],
                    'category' => CategoryResource::make($a->category)->resolve(),
                ])->values(),
        ];
    }
}
