<?php

namespace App\Services;

use App\Models\InvestmentPlan;

/**
 * The single source of truth for plan figures. resources/js/lib/plan.js mirrors it for the live preview.
 *
 * - amount per category = capital × percent / 100 (computed, never stored)
 * - weighted return     = Σ(percent × historical return) / Σ(percent)
 */
class PlanCalculator
{
    /**
     * @param  iterable<array{category_id:int, percent:int, historical_return:float}>  $allocations
     * @return array{capital:int, total_percent:int, total_amount:int, weighted_return:float, rows:list<array>}
     */
    public function calculate(int $capital, iterable $allocations): array
    {
        $rows = [];
        $totalPercent = 0;
        $weightedSum = 0.0;

        foreach ($allocations as $a) {
            $totalPercent += $a['percent'];
            $weightedSum += $a['percent'] * $a['historical_return'];
            $rows[] = [
                'category_id' => $a['category_id'],
                'percent' => $a['percent'],
                'amount' => $this->amount($capital, $a['percent']),
                'historical_return' => $a['historical_return'],
            ];
        }

        foreach ($rows as &$row) {
            $row['contribution'] = $totalPercent > 0 ? round($row['percent'] * $row['historical_return'] / $totalPercent, 2) : 0.0;
        }

        return [
            'capital' => $capital,
            'total_percent' => $totalPercent,
            'total_amount' => array_sum(array_column($rows, 'amount')),
            'weighted_return' => $totalPercent > 0 ? round($weightedSum / $totalPercent, 1) : 0.0,
            'rows' => $rows,
        ];
    }

    /** Expects the plan's allocations with their categories loaded. */
    public function forPlan(InvestmentPlan $plan): array
    {
        return $this->calculate($plan->capital, $plan->allocations->map(fn ($a) => [
            'category_id' => $a->category_id,
            'percent' => $a->percent,
            'historical_return' => (float) $a->category->historical_return,
        ]));
    }

    public function amount(int $capital, int $percent): int
    {
        return intdiv($capital * $percent, 100);
    }
}
