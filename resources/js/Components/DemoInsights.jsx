import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';

/** 2 or 3 short observations from the plan, as numbered drawing notes. Descriptive only, never advice. */
export default function DemoInsights({ plan, stacked = false }) {
    const { t, pick } = useT();
    const rows = plan.allocations;
    if (rows.length === 0) return null;

    const largest = rows.reduce((a, b) => (b.percent > a.percent ? b : a));
    const best = rows.reduce((a, b) => (b.category.historical_return > a.category.historical_return ? b : a));

    const insights = [
        t('analytics.insight.largest', { name: pick(largest.category, 'short'), percent: largest.percent }),
        t('analytics.insight.best', { name: pick(best.category, 'short'), ret: formatPct(best.category.historical_return) }),
        largest.percent > 50
            ? t('analytics.insight.concentrated', { name: pick(largest.category, 'short'), percent: largest.percent })
            : t('analytics.insight.spread', { count: rows.length }),
    ];

    return (
        <ol className={`grid gap-x-8 ${stacked ? "" : "sm:grid-cols-3"}`}>
            {insights.map((text, i) => (
                <li key={text} className="grid grid-cols-[32px_1fr] gap-2 border-t border-line py-3 text-[15px] text-ink">
                    <span className="mono pt-0.5 text-xs text-ink-3">0{i + 1}</span>
                    <p>{text}</p>
                </li>
            ))}
        </ol>
    );
}
