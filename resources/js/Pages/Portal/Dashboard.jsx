import { ArrowRightIcon, ChartPieSliceIcon } from '@phosphor-icons/react';
import { Link } from '@inertiajs/react';
import EmptyState from '@/Components/EmptyState';
import FigureTag from '@/Components/FigureTag';
import FloorPlan from '@/Components/FloorPlan';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDayMonth, formatEur, formatNumber, formatPct } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

/** draft → nothing done; submitted → sent, REM is reviewing; reviewed → reviewed, next is the call. */
const STEPS = ['sent', 'review', 'call'];
const stepState = (status, i) => {
    const done = status === 'reviewed' ? 2 : status === 'submitted' ? 1 : 0;
    return i < done ? 'done' : i === done && status !== 'draft' ? 'now' : '';
};

function Row({ label, children }) {
    return (
        <div className="flex items-baseline gap-3 border-t border-line py-3 first:border-t-0">
            <dt className="flex-1 text-[15px] text-ink-2">{label}</dt>
            <dd className="flex flex-col items-end gap-1.5 text-[17px] font-medium tabular-nums">{children}</dd>
        </div>
    );
}

export default function Dashboard({ plan, stats, updates }) {
    const { t, locale, pick } = useT();
    const rooms = [...(plan?.allocations ?? [])].sort((a, b) => a.category_id - b.category_id).map((a) => ({
        id: a.category_id,
        label: pick(a.category, 'short'),
        percent: a.percent,
        amount: formatEur(a.amount, locale),
        pattern: patternFor(a.category),
    }));
    const planLabel = t('plan.aria', { list: rooms.map((r) => `${r.label} ${r.percent}%`).join(', ') });

    return (
        <PortalLayout title={t('dashboard.title')}>
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
                <div>
                    {plan ? (
                        <>
                            <section aria-labelledby="capital-h">
                                <h2 id="capital-h" className="text-[13px] font-medium text-ink-3">
                                    {t('dashboard.capital')}
                                </h2>
                                <p className="figure mt-1 text-[clamp(52px,15vw,76px)] leading-[0.95] font-extralight">
                                    {formatNumber(plan.capital, locale)}
                                    <span className="ml-[0.12em] font-extralight text-ink-2">€</span>
                                </p>
                                <p className="mt-2 text-sm text-ink-2">{t('dashboard.capital_note')}</p>
                                <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 border-y border-line py-4">
                                    <span className="figure row-span-2 text-[28px]">{formatPct(plan.weighted_return)}</span>
                                    <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                                        {t('dashboard.avg_return')} <FigureTag type="simulated" />
                                    </span>
                                    <span className="text-sm leading-snug text-ink-2">{t('dashboard.avg_return_note')}</span>
                                </div>
                            </section>

                            <section className="mt-10" aria-labelledby="plan-h">
                                <div className="mb-4 flex items-baseline justify-between gap-3">
                                    <h2 id="plan-h" className="text-[19px] font-medium tracking-[-0.01em]">
                                        {t('dashboard.allocation')}
                                    </h2>
                                    <Link href="/portal/plan" className="link">
                                        {t('dashboard.edit_plan')} <ArrowRightIcon aria-hidden="true" />
                                    </Link>
                                </div>
                                <Link href="/portal/plan" aria-label={t('dashboard.edit_plan')} className="block">
                                    <FloorPlan rooms={rooms} draft={plan.status === 'draft'} ariaLabel={planLabel} labels={{ free: t('plan.free'), over: t('plan.over'), empty: t('plan.pick_first') }} />
                                </Link>
                                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                                    {rooms.map((r) => (
                                        <li key={r.id} className="inline-flex items-center gap-2 text-[13px] text-ink-2">
                                            <span className={`swatch ${r.pattern}`} aria-hidden="true" />
                                            {r.label} <span className="tabular-nums">{r.percent}%</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        </>
                    ) : (
                        <EmptyState
                            icon={ChartPieSliceIcon}
                            title={t('dashboard.no_plan_title')}
                            text={t('dashboard.no_plan_text')}
                            action={
                                <Link href="/portal/plan" className="btn-primary">
                                    {t('dashboard.create_plan')}
                                </Link>
                            }
                        />
                    )}
                </div>

                <div className="grid gap-12">
                    {plan && (
                        <section aria-labelledby="status-h">
                            <div className="mb-3 flex items-baseline justify-between gap-3">
                                <h2 id="status-h" className="text-[19px] font-medium tracking-[-0.01em]">
                                    {t('dashboard.status')}
                                </h2>
                                <span className={`tag ${plan.status === 'draft' ? 'tag--target' : 'tag--actual'}`}>{t(`plan.status.${plan.status}`)}</span>
                            </div>
                            <ol className="grid grid-cols-3 gap-1">
                                {STEPS.map((s, i) => {
                                    const st = stepState(plan.status, i);
                                    return (
                                        <li
                                            key={s}
                                            className={`border-t-2 pt-2.5 text-[12.5px] leading-snug ${
                                                st === 'done' ? 'border-ink text-ink' : st === 'now' ? 'border-champ font-medium text-ink' : 'border-dashed border-line-2 text-ink-3'
                                            }`}
                                        >
                                            {t(`dashboard.step.${s}`)}
                                        </li>
                                    );
                                })}
                            </ol>
                            {plan.submitted_at && <p className="mt-3 text-sm text-ink-2">{t('plan.sent_caption', { date: formatDayMonth(plan.submitted_at, locale) })}</p>}
                        </section>
                    )}

                    <section aria-labelledby="portfolio-h">
                        <h2 id="portfolio-h" className="mb-2 text-[19px] font-medium tracking-[-0.01em]">
                            {t('dashboard.portfolio')}
                        </h2>
                        <dl>
                            <Row label={t('dashboard.active_projects')}>{stats.active}</Row>
                            <Row label={t('dashboard.completed_projects')}>{stats.completed}</Row>
                            <Row label={t('dashboard.categories')}>{plan?.allocations.length ?? 0}</Row>
                            <Row label={t('dashboard.demo_profit')}>
                                {formatEur(stats.demo_profit, locale)}
                                <FigureTag type="simulated" />
                            </Row>
                        </dl>
                    </section>

                    <section aria-labelledby="activity-h">
                        <div className="mb-2 flex items-baseline justify-between gap-3">
                            <h2 id="activity-h" className="text-[19px] font-medium tracking-[-0.01em]">
                                {t('dashboard.latest_activity')}
                            </h2>
                            <Link href="/portal/projects" className="link">
                                {t('dashboard.view_projects')} <ArrowRightIcon aria-hidden="true" />
                            </Link>
                        </div>
                        {updates.length === 0 ? (
                            <p className="text-sm text-ink-2">{t('dashboard.no_activity')}</p>
                        ) : (
                            <ol>
                                {updates.map((u) => (
                                    <li key={u.id} className="border-t border-line last:border-b">
                                        <Link href={`/portal/projects/${u.project.id}`} className="grid min-h-12 grid-cols-[60px_1fr] gap-3 py-3 hover:bg-surface-2/60">
                                            <time dateTime={u.published_at} className="mono pt-0.5 text-xs text-ink-3 uppercase">
                                                {formatDayMonth(u.published_at, locale)}
                                            </time>
                                            <span>
                                                <span className="block text-[15.5px] font-medium text-ink">{u.project.name}</span>
                                                <span className="mt-0.5 block text-[14.5px] text-ink-2">{pick(u, 'title')}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </div>
            </div>
        </PortalLayout>
    );
}
