import { Link } from '@inertiajs/react';
import Card from '@/Components/Card';
import CategoryBars from '@/Components/CategoryBars';
import DemoInsights from '@/Components/DemoInsights';
import Disclaimer from '@/Components/Disclaimer';
import FigureTag from '@/Components/FigureTag';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatEur, formatPct } from '@/lib/format';

export default function Analytics({ plan, categories }) {
    const { t, locale, pick } = useT();
    const selected = new Set((plan?.allocations ?? []).map((a) => a.category_id));

    return (
        <PortalLayout title={t('analytics.title')}>
            <div className="space-y-5">
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                    <Card title={t('analytics.historical_by_category')} action={<FigureTag type="historical" />}>
                        <CategoryBars categories={categories} selectedIds={selected} />
                        <p className="mt-3 flex items-center gap-2 text-xs text-navy-600">
                            <span className="size-2.5 rounded-sm bg-emerald-600" aria-hidden="true" /> {t('analytics.legend_selected')}
                            <span className="ml-3 size-2.5 rounded-sm bg-ivory-200" aria-hidden="true" /> {t('analytics.legend_other')}
                        </p>
                        <Disclaimer className="mt-3" />
                    </Card>

                    <Card>
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="font-display text-xl font-semibold">{t('dashboard.avg_return')}</h2>
                            <FigureTag type="simulated" />
                        </div>
                        {plan ? (
                            <>
                                <p className="figure mt-3 text-5xl text-emerald-700">{formatPct(plan.weighted_return)}</p>
                                <p className="mt-3 text-sm text-navy-600">{t('analytics.weighted_note')}</p>
                            </>
                        ) : (
                            <p className="mt-3 text-sm text-navy-600">
                                {t('analytics.no_plan')}{' '}
                                <Link href="/portal/plan" className="text-champagne-700 underline">
                                    {t('dashboard.create_plan')}
                                </Link>
                            </p>
                        )}
                        <Disclaimer className="mt-3" />
                    </Card>
                </div>

                {plan && (
                    <Card title={t('analytics.table_title')}>
                        <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" tabIndex={0} role="region" aria-label={t('analytics.table_title')}>
                            <table className="w-full min-w-[560px] text-sm">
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
                                    <tr className="border-t-2 border-navy-900 font-semibold">
                                        <th scope="row" className="py-3 pr-3 text-left">{t('analytics.total')}</th>
                                        <td className="px-3 py-3 text-right">{plan.total_percent}%</td>
                                        <td className="px-3 py-3 text-right">{formatEur(plan.total_amount, locale)}</td>
                                        <td className="px-3 py-3" />
                                        <td className="py-3 pl-3 text-right text-emerald-700">{formatPct(plan.weighted_return)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </Card>
                )}

                {plan && (
                    <section aria-labelledby="insights-title">
                        <h2 id="insights-title" className="mb-3 font-display text-xl font-semibold">{t('analytics.insights_title')}</h2>
                        <DemoInsights plan={plan} />
                    </section>
                )}

                <details className="group rounded-2xl border border-ivory-200 bg-white p-5">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between font-display text-xl font-semibold">
                        {t('analytics.methodology')}
                        <span className="text-champagne-700 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <div className="mt-3 space-y-2 text-sm leading-relaxed text-navy-600">
                        <p>{t('analytics.method.amounts')}</p>
                        <p>{t('analytics.method.weighted')}</p>
                        <p>{t('analytics.method.labels')}</p>
                        <p>{t('analytics.method.demo')}</p>
                    </div>
                </details>
            </div>
        </PortalLayout>
    );
}
