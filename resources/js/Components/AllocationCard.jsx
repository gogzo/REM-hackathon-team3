import { useId } from 'react';
import CategoryIcon from '@/Components/CategoryIcon';
import FigureTag from '@/Components/FigureTag';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';

/** One category on the Investments screen: tick it to expand the slider and see the live € amount. */
export default function AllocationCard({ category, selected, percent = 0, amount = 0, onToggle, onPercent, error }) {
    const { t, locale, pick } = useT();
    const id = useId();
    const name = pick(category, 'name');

    return (
        <div className={`rounded-2xl border bg-white transition-colors ${selected ? 'border-navy-900' : 'border-ivory-200'}`}>
            <label className="flex min-h-16 cursor-pointer items-center gap-3 p-3.5 sm:gap-4 sm:p-4">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full sm:size-11 ${selected ? 'bg-navy-900 text-champagne-400' : 'bg-ivory-100 text-navy-800'}`}>
                    <CategoryIcon name={category.icon} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-medium text-navy-900">{name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-navy-600">
                        {t('plan.historical_return')}
                        <span className="font-semibold tabular-nums text-emerald-700">{formatPct(category.historical_return)}</span>
                        <FigureTag type="historical" />
                    </span>
                </span>
                <input type="checkbox" checked={selected} onChange={onToggle} className="size-6 shrink-0 accent-navy-900" />
            </label>

            {selected && (
                <div className="border-t border-ivory-200 px-3.5 pt-3 pb-3.5 sm:px-4 sm:pb-4">
                    <div className="flex items-baseline justify-between gap-3">
                        <span className="label-caps">{t('plan.allocation')}</span>
                        <span className="figure text-2xl text-navy-900" aria-live="polite">
                            {formatEur(amount, locale)}
                        </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                        <label htmlFor={`${id}-range`} className="sr-only">
                            {t('plan.percent_for', { name })}
                        </label>
                        <input
                            id={`${id}-range`}
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={percent}
                            onChange={(e) => onPercent(e.target.value)}
                            className="h-11 flex-1"
                        />
                        <label htmlFor={`${id}-num`} className="sr-only">
                            {t('plan.percent_exact_for', { name })}
                        </label>
                        <div className="relative w-20">
                            <input
                                id={`${id}-num`}
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={100}
                                value={percent}
                                onChange={(e) => onPercent(e.target.value)}
                                className="input pr-7 text-right tabular-nums"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-navy-600" aria-hidden="true">
                                %
                            </span>
                        </div>
                    </div>
                    {error && <p className="mt-2 text-sm text-loss-600">{error}</p>}
                </div>
            )}
        </div>
    );
}
