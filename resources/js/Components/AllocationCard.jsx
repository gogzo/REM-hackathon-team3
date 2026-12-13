import { LockSimpleIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { memo, useId } from 'react';
import CategoryIcon from '@/Components/CategoryIcon';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';
import { colorFor, patternFor } from '@/lib/patterns';

/**
 * One category on the plan screen. A switch adds it to the plan; then the exact percent (typed),
 * a ruler slider in 5% steps, and − / + buttons so dragging is never the only way (WCAG 2.5.7).
 * Money REM already uses in this category's projects (`lockedAmount`) keeps the category in the plan
 * and sets the lowest percent (`minPercent`).
 *
 * `onToggle(id)` and `onPercent(id, value, clamp)` take the category id, so the page can pass the same functions
 * to every card and a keystroke redraws only the card that changed.
 */
function AllocationCard({ category, selected, percent = 0, amount = 0, minPercent = 0, lockedAmount = 0, onToggle, onPercent, onFocusRange, error }) {
    const { t, locale, pick } = useT();
    const id = useId();
    const name = pick(category, 'name');
    const short = pick(category, 'short');
    const step = (d) => onPercent(category.id, Math.max(minPercent, Math.min(100, percent + d)));
    const pinned = selected && lockedAmount > 0;

    return (
        <li className={`border-t border-line py-4 last:border-b ${colorFor(category)} ${selected ? '' : 'text-ink-2'}`} id={`cat-${category.id}`}>
            <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3">
                <span className={`row-span-2 grid size-10 place-items-center self-start border border-line-2 ${patternFor(category)} ${selected ? 'tint' : ''}`} aria-hidden="true">
                    <span className="bg-bg p-[3px] text-lg leading-none">
                        <CategoryIcon name={category.icon} />
                    </span>
                </span>
                <p className={`leading-snug font-medium [overflow-wrap:anywhere] ${selected ? 'text-ink' : 'text-ink-2'}`}>{name}</p>
                <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-ink-2">
                        <span className="mono text-sm">{formatPct(category.historical_return)}</span> {t('plan.historical_avg')}
                    </p>
                    <label className="switch -my-1 shrink-0">
                        <span className="hidden min-[340px]:inline">{t('plan.in_plan')}</span>
                        <input type="checkbox" className="sr-only" checked={selected} disabled={pinned} onChange={() => onToggle(category.id)} aria-label={`${name}, ${t('plan.in_plan')}`} />
                        <span className="track" aria-hidden="true" />
                    </label>
                </div>
            </div>

            {/* Opens smoothly when the category is switched on (and is not focusable while closed). */}
            <div className={`reveal ${selected ? 'is-open' : ''}`} inert={!selected}>
                <div>
                    <div className="mt-2 flex min-h-12 items-center gap-3">
                        <label htmlFor={`${id}-num`} className="sr-only">
                            {t('plan.percent_exact_for', { name })}
                        </label>
                        <span className="inline-flex items-baseline border-b border-dashed border-line-2 focus-within:border-accent">
                            <input
                                id={`${id}-num`}
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={100}
                                value={percent}
                                // While typing, no minimum is forced ("45" must not become "20" at the "4"); it applies on leaving.
                                onChange={(e) => onPercent(category.id, e.target.value, false)}
                                onBlur={() => onPercent(category.id, percent, true)}
                                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                                className="figure w-[3.2ch] bg-transparent text-right text-[30px] leading-none text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                            <span className="figure text-[30px] leading-none text-ink">%</span>
                        </span>
                        <span className="mono text-sm text-ink-2" aria-live="polite">
                            {formatEur(amount, locale)}
                        </span>
                    </div>
                    <div className="mt-1 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-1.5">
                        <button type="button" onClick={() => step(-5)} disabled={percent <= minPercent} className="grid size-11 place-items-center border border-line-2 transition-colors hover:bg-surface-2 disabled:opacity-35" aria-label={t('plan.decrease', { name: short })}>
                            <MinusIcon aria-hidden="true" />
                        </button>
                        <div className="ruler" style={{ '--p': Math.min(percent, 100) }}>
                            <div className="ruler__ticks" />
                            <div className="ruler__fill" />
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
                                aria-valuetext={`${percent}%, ${formatEur(amount, locale)}`}
                                onChange={(e) => onPercent(category.id, e.target.value)}
                                onFocus={() => onFocusRange?.(category.id)}
                                onBlur={() => onFocusRange?.(null)}
                            />
                        </div>
                        <button type="button" onClick={() => step(5)} disabled={percent >= 100} className="grid size-11 place-items-center border border-line-2 transition-colors hover:bg-surface-2 disabled:opacity-35" aria-label={t('plan.increase', { name: short })}>
                            <PlusIcon aria-hidden="true" />
                        </button>
                    </div>
                    {pinned && (
                        <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-2 lg:text-sm">
                            <LockSimpleIcon className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                            {t('plan.category_locked', { amount: formatEur(lockedAmount, locale), percent: minPercent })}
                        </p>
                    )}
                    {error && <p className="mt-2 text-sm text-warn">{error}</p>}
                </div>
            </div>
        </li>
    );
}

export default memo(AllocationCard);
