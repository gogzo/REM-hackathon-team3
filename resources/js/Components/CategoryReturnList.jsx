import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

/**
 * One row per category: swatch, name, historical return and a bar in the category's colour (not green: these are
 * historical, not actual). Categories in the investor's plan are filled; the others are drawn as outlines.
 */
export default function CategoryReturnList({ categories, selectedIds }) {
    const { t, pick } = useT();
    const max = Math.max(...categories.map((c) => c.historical_return), 1);

    return (
        <>
        {selectedIds && (
            <p className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2" aria-hidden="true">
                <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-5 bg-ink" /> {t('analytics.legend_selected')}
                </span>
                <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-5 border-2 border-ink" /> {t('analytics.legend_other')}
                </span>
            </p>
        )}
        <ul className="grid gap-4">
            {categories.map((c) => {
                const inPlan = !selectedIds || selectedIds.has(c.id);
                return (
                    <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5">
                        <span className={`flex items-center gap-2.5 text-base ${inPlan ? 'font-medium text-ink' : 'text-ink-3'}`}>
                            <span className={`swatch ${patternFor(c)}`} aria-hidden="true" />
                            <span className="truncate">{pick(c, 'short')}</span>
                        </span>
                        <span className="mono text-sm">{formatPct(c.historical_return)}</span>
                        <span className="relative col-span-2 h-3.5" aria-hidden="true">
                            <span
                                className={`absolute inset-y-0 left-0 ${patternFor(c)} ${inPlan ? 'fill-c' : 'border-2 border-(--c) !bg-none'}`}
                                style={{ width: `${(c.historical_return / max) * 100}%` }}
                            />
                        </span>
                        {selectedIds && <span className="sr-only">{inPlan ? t('analytics.legend_selected') : t('analytics.legend_other')}</span>}
                    </li>
                );
            })}
        </ul>
        </>
    );
}
