import FigureTag from '@/Components/FigureTag';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

/**
 * How the weighted average is built, row by row: percent × historical return = contribution.
 * A list on phones (no sideways scrolling), a table from `sm` up. Same figures and tags in both.
 */
export default function AllocationBreakdown({ plan }) {
    const { t, locale, pick } = useT();

    return (
        <>
            <div className="sm:hidden">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-3">
                    <span className="flex items-center gap-1.5">{t('analytics.col.historical')} <FigureTag type="historical" /></span>
                    <span className="flex items-center gap-1.5">{t('analytics.col.contribution')} <FigureTag type="simulated" /></span>
                </p>
                <ul className="mt-3">
                    {plan.allocations.map((a) => (
                        <li key={a.category_id} className="border-t border-line py-3">
                            <div className="flex items-baseline justify-between gap-3">
                                <p className="flex items-center gap-2.5 font-medium text-ink">
                                    <span className={`swatch ${patternFor(a.category)}`} aria-hidden="true" />
                                    {pick(a.category, 'short')}
                                </p>
                                <p className="mono shrink-0 text-sm">{a.percent}%</p>
                            </div>
                            <dl className="mt-1.5 grid grid-cols-3 gap-2 text-[13px]">
                                <div>
                                    <dt className="text-ink-3">{t('analytics.col.amount')}</dt>
                                    <dd className="mono mt-0.5 text-ink">{formatEur(a.amount, locale)}</dd>
                                </div>
                                <div>
                                    <dt className="text-ink-3">{t('analytics.col.historical_short')}</dt>
                                    <dd className="mono mt-0.5 text-ink">{formatPct(a.category.historical_return)}</dd>
                                </div>
                                <div className="text-right">
                                    <dt className="text-ink-3">{t('analytics.col.contribution')}</dt>
                                    <dd className="mono mt-0.5 text-ink">{formatPct(a.contribution)}</dd>
                                </div>
                            </dl>
                        </li>
                    ))}
                </ul>
                <div className="flex items-baseline justify-between gap-3 border-t-2 border-ink pt-3 font-medium">
                    <span>{t('analytics.total')}</span>
                    <span className="mono text-sm">
                        {plan.total_percent}% · {formatPct(plan.weighted_return)}
                    </span>
                </div>
            </div>

            <table className="hidden w-full text-sm sm:table">
                <thead>
                    <tr className="border-b border-line-2 text-left text-[13px] text-ink-3">
                        <th scope="col" className="py-2 pr-3 font-medium">{t('analytics.col.category')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">{t('analytics.col.percent')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">{t('analytics.col.amount')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">
                            {t('analytics.col.historical')} <FigureTag type="historical" />
                        </th>
                        <th scope="col" className="py-2 pl-3 text-right font-medium">
                            {t('analytics.col.contribution')} <FigureTag type="simulated" />
                        </th>
                    </tr>
                </thead>
                <tbody className="mono text-[13px]">
                    {plan.allocations.map((a) => (
                        <tr key={a.category_id} className="border-b border-line last:border-0">
                            <th scope="row" className="py-3 pr-3 text-left font-sans text-sm font-medium text-ink">
                                <span className="flex items-center gap-2.5">
                                    <span className={`swatch ${patternFor(a.category)}`} aria-hidden="true" />
                                    {pick(a.category, 'name')}
                                </span>
                            </th>
                            <td className="px-3 py-3 text-right">{a.percent}%</td>
                            <td className="px-3 py-3 text-right">{formatEur(a.amount, locale)}</td>
                            <td className="px-3 py-3 text-right">{formatPct(a.category.historical_return)}</td>
                            <td className="py-3 pl-3 text-right">{formatPct(a.contribution)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="border-t-2 border-ink font-medium">
                        <th scope="row" className="py-3 pr-3 text-left">{t('analytics.total')}</th>
                        <td className="mono px-3 py-3 text-right text-[13px]">{plan.total_percent}%</td>
                        <td className="mono px-3 py-3 text-right text-[13px]">{formatEur(plan.total_amount, locale)}</td>
                        <td className="px-3 py-3" />
                        <td className="mono py-3 pl-3 text-right text-[13px]">{formatPct(plan.weighted_return)}</td>
                    </tr>
                </tfoot>
            </table>
        </>
    );
}
