import FigureTag from '@/Components/FigureTag';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';

/**
 * The plan's allocation: a list on phones (no sideways scrolling), a table from `sm` up.
 * Same figures and tags in both.
 */
export default function AllocationBreakdown({ plan }) {
    const { t, locale, pick } = useT();

    return (
        <>
            {/* Phone */}
            <div className="sm:hidden">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-navy-600">
                    <span className="flex items-center gap-1">{t('analytics.col.historical')} <FigureTag type="historical" /></span>
                    <span className="flex items-center gap-1">{t('analytics.col.contribution')} <FigureTag type="simulated" /></span>
                </p>
                <ul className="mt-3 divide-y divide-ivory-200">
                    {plan.allocations.map((a) => (
                        <li key={a.category_id} className="py-3">
                            <div className="flex items-baseline justify-between gap-3">
                                <p className="font-medium text-navy-900">{pick(a.category, 'name')}</p>
                                <p className="shrink-0 font-semibold tabular-nums">{a.percent}%</p>
                            </div>
                            <dl className="mt-1.5 grid grid-cols-3 gap-2 text-xs tabular-nums">
                                <div>
                                    <dt className="text-navy-600">{t('analytics.col.amount')}</dt>
                                    <dd className="mt-0.5 text-sm text-navy-900">{formatEur(a.amount, locale)}</dd>
                                </div>
                                <div>
                                    <dt className="text-navy-600">{t('analytics.col.historical_short')}</dt>
                                    <dd className="mt-0.5 text-sm text-emerald-700">{formatPct(a.category.historical_return)}</dd>
                                </div>
                                <div className="text-right">
                                    <dt className="text-navy-600">{t('analytics.col.contribution')}</dt>
                                    <dd className="mt-0.5 text-sm text-navy-900">{formatPct(a.contribution)}</dd>
                                </div>
                            </dl>
                        </li>
                    ))}
                </ul>
                <div className="flex items-baseline justify-between gap-3 border-t-2 border-navy-900 pt-3 font-semibold tabular-nums">
                    <span>{t('analytics.total')}</span>
                    <span>
                        {plan.total_percent}% · {formatEur(plan.total_amount, locale)} · <span className="text-emerald-700">{formatPct(plan.weighted_return)}</span>
                    </span>
                </div>
            </div>

            {/* Tablet and desktop */}
            <table className="hidden w-full text-sm sm:table">
                <thead>
                    <tr className="border-b border-ivory-200 text-left text-xs text-navy-600">
                        <th scope="col" className="py-2 pr-3 font-medium">{t('analytics.col.category')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">{t('analytics.col.percent')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">{t('analytics.col.amount')}</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">{t('analytics.col.historical')} <FigureTag type="historical" /></th>
                        <th scope="col" className="py-2 pl-3 text-right font-medium">{t('analytics.col.contribution')} <FigureTag type="simulated" /></th>
                    </tr>
                </thead>
                <tbody className="tabular-nums">
                    {plan.allocations.map((a) => (
                        <tr key={a.category_id} className="border-b border-ivory-200 last:border-0">
                            <th scope="row" className="py-3 pr-3 text-left font-medium text-navy-900">{pick(a.category, 'name')}</th>
                            <td className="px-3 py-3 text-right">{a.percent}%</td>
                            <td className="px-3 py-3 text-right">{formatEur(a.amount, locale)}</td>
                            <td className="px-3 py-3 text-right text-emerald-700">{formatPct(a.category.historical_return)}</td>
                            <td className="py-3 pl-3 text-right">{formatPct(a.contribution)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="border-t-2 border-navy-900 font-semibold tabular-nums">
                        <th scope="row" className="py-3 pr-3 text-left">{t('analytics.total')}</th>
                        <td className="px-3 py-3 text-right">{plan.total_percent}%</td>
                        <td className="px-3 py-3 text-right">{formatEur(plan.total_amount, locale)}</td>
                        <td className="px-3 py-3" />
                        <td className="py-3 pl-3 text-right text-emerald-700">{formatPct(plan.weighted_return)}</td>
                    </tr>
                </tfoot>
            </table>
        </>
    );
}
