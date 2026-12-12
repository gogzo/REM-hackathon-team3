import { Lightbulb } from 'lucide-react';
import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';

/** 2–3 short observations generated from the plan. Descriptive only, never advice. */
export default function DemoInsights({ plan }) {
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
        <ul className="grid gap-3 sm:grid-cols-3">
            {insights.map((text) => (
                <li key={text} className="flex gap-3 rounded-2xl border border-ivory-200 bg-white p-4 text-sm text-navy-900">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-champagne-700" aria-hidden="true" />
                    <p>{text}</p>
                </li>
            ))}
        </ul>
    );
}
