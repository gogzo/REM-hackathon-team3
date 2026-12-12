import { CaretDownIcon } from '@phosphor-icons/react';
import { Link } from '@inertiajs/react';
import AllocationBreakdown from '@/Components/AllocationBreakdown';
import CategoryBars from '@/Components/CategoryBars';
import DemoInsights from '@/Components/DemoInsights';
import Disclaimer from '@/Components/Disclaimer';
import FigureTag from '@/Components/FigureTag';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatPct } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

const KINDS = ['actual', 'historical', 'target', 'simulated'];

export default function Analytics({ plan, categories }) {
    const { t, pick } = useT();
    const selected = new Set((plan?.allocations ?? []).map((a) => a.category_id));
    const contributions = (plan?.allocations ?? []).map((a) => ({ id: a.category_id, name: pick(a.category, 'short'), value: a.contribution, pattern: patternFor(a.category) }));

    return (
        <PortalLayout title={t('analytics.title')}>
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
                <div className="grid gap-12">
                    <section aria-labelledby="avg-h">
                        <h2 id="avg-h" className="text-[13px] font-medium text-ink-3">
                            {t('dashboard.avg_return')}
                        </h2>
                        {plan ? (
                            <>
                                <p className="figure mt-1 text-[48px] leading-none font-extralight">{formatPct(plan.weighted_return)}</p>
                                <p className="mt-3 flex flex-wrap gap-2">
                                    <FigureTag type="historical" /> <FigureTag type="simulated" />
                                </p>
                                <p className="mt-3 max-w-[52ch] text-sm text-ink-2">{t('analytics.weighted_note')}</p>

                                <h3 className="mt-8 text-[13px] font-medium text-ink-3">{t('analytics.contribution_title')}</h3>
                                <div role="img" aria-label={contributions.map((c) => `${c.name} ${formatPct(c.value, { signed: false })}`).join(', ')} className="mt-2 flex h-10 border-2 border-ink">
                                    {contributions.map((c) => (
                                        <div key={c.id} className={`border-r border-ink last:border-r-0 ${c.pattern}`} style={{ flex: c.value }} />
                                    ))}
                                </div>
                                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                                    {contributions.map((c) => (
                                        <li key={c.id} className="inline-flex items-center gap-2 text-[13px] text-ink-2">
                                            <span className={`swatch ${c.pattern}`} aria-hidden="true" />
                                            {c.name} <span className="tabular-nums">{formatPct(c.value, { signed: false })}</span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        ) : (
                            <p className="mt-3 text-[15px] text-ink-2">
                                {t('analytics.no_plan')}{' '}
                                <Link href="/portal/plan" className="link">
                                    {t('dashboard.create_plan')}
                                </Link>
                            </p>
                        )}
                    </section>

                    <section aria-labelledby="bycat-h">
                        <div className="mb-4 flex items-baseline justify-between gap-3">
                            <h2 id="bycat-h" className="text-[19px] font-medium tracking-[-0.01em]">
                                {t('analytics.historical_by_category')}
                            </h2>
                            <FigureTag type="historical" />
                        </div>
                        <CategoryBars categories={categories} selectedIds={selected} />
                        <Disclaimer className="mt-4" />
                    </section>

                    {plan && (
                        <section aria-labelledby="table-h">
                            <h2 id="table-h" className="mb-3 text-[19px] font-medium tracking-[-0.01em]">
                                {t('analytics.table_title')}
                            </h2>
                            <AllocationBreakdown plan={plan} />
                        </section>
                    )}
                </div>

                <div className="grid gap-12">
                    {plan && (
                        <section aria-labelledby="insights-h">
                            <h2 id="insights-h" className="mb-2 text-[19px] font-medium tracking-[-0.01em]">
                                {t('analytics.insights_title')}
                            </h2>
                            <DemoInsights plan={plan} stacked />
                        </section>
                    )}

                    <section aria-labelledby="legend-h">
                        <h2 id="legend-h" className="mb-3 text-[19px] font-medium tracking-[-0.01em]">
                            {t('analytics.legend_title')}
                        </h2>
                        <ul className="grid gap-2.5">
                            {KINDS.map((k) => (
                                <li key={k} className="grid grid-cols-[112px_1fr] items-center gap-3 text-sm text-ink-2">
                                    <FigureTag type={k} className="justify-self-start" />
                                    <span>{t(`figure.${k}.hint`)}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <details className="group border-y border-line">
                        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between py-3 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                            {t('analytics.methodology')}
                            <CaretDownIcon className="transition-transform group-open:rotate-180" aria-hidden="true" />
                        </summary>
                        <div className="grid gap-2 pb-4 text-sm leading-relaxed text-ink-2">
                            <p>{t('analytics.method.amounts')}</p>
                            <p>{t('analytics.method.weighted')}</p>
                            <p>{t('analytics.method.labels')}</p>
                            <p>{t('analytics.method.demo')}</p>
                        </div>
                    </details>
                </div>
            </div>
        </PortalLayout>
    );
}
