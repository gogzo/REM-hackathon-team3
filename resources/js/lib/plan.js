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

/**
 * What the investor should do next, from the total percent: shared by the summary card and the phone's sticky bar.
 * @returns {{ key: string, params?: object, tone: string, bar: string }}
 */
export function planStatus(totalPercent, selectedCount) {
    if (selectedCount === 0) return { key: 'plan.pick_first', tone: 'text-navy-600', bar: 'navy' };
    const diff = totalPercent - 100;
    if (diff > 0) return { key: 'plan.reduce_by', params: { n: diff }, tone: 'text-loss-600', bar: 'loss' };
    if (diff < 0) return { key: 'plan.add_more', params: { n: -diff }, tone: 'text-navy-600', bar: 'navy' };
    return { key: 'plan.ready', tone: 'text-emerald-700', bar: 'emerald' };
}

/** Split 100% evenly over the chosen categories in whole percents; the first ones take the remainder (e.g. 34/33/33). */
export function splitEvenly(ids) {
    if (ids.length === 0) return {};
    const base = Math.floor(100 / ids.length);
    const rest = 100 - base * ids.length;
    return Object.fromEntries(ids.map((id, i) => [id, base + (i < rest ? 1 : 0)]));
}
