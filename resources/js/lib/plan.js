/**
 * Mirror of App\Services\PlanCalculator for the live preview. The server recomputes everything on save.
 * @param {number} capital
 * @param {Record<number, number>} allocations category id → percent
 * @param {Array<{id:number, historical_return:number}>} categories
 */
export function computePlan(capital, allocations, categories) {
    const byId = Object.fromEntries(categories.map((c) => [c.id, c]));
    const entries = Object.entries(allocations)
        .map(([id, percent]) => ({ category: byId[id], percent: Number(percent) || 0 }))
        .filter((e) => e.category);

    const totalPercent = entries.reduce((sum, e) => sum + e.percent, 0);
    const weightedSum = entries.reduce((sum, e) => sum + e.percent * e.category.historical_return, 0);

    const rows = entries.map((e) => ({
        category: e.category,
        percent: e.percent,
        amount: amount(capital, e.percent),
        contribution: totalPercent > 0 ? (e.percent * e.category.historical_return) / totalPercent : 0,
    }));

    return {
        rows,
        totalPercent,
        totalAmount: rows.reduce((sum, r) => sum + r.amount, 0),
        weightedReturn: totalPercent > 0 ? Math.round((weightedSum / totalPercent) * 10) / 10 : 0,
    };
}

export const amount = (capital, percent) => Math.floor(((Number(capital) || 0) * percent) / 100);
