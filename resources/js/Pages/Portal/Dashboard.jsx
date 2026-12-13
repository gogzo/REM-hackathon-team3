import { ArrowRightIcon, ChartPieSliceIcon, LockSimpleIcon } from '@phosphor-icons/react';
import { Link } from '@inertiajs/react';
import EmptyState from '@/Components/EmptyState';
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
            <dt className="flex-1 text-base text-ink-2">{label}</dt>
            <dd className="flex flex-col items-end gap-1.5 text-lg font-medium tabular-nums">{children}</dd>
        </div>
    );
}

export default function Dashboard({ plan, capital, stats, updates }) {
    const { t, locale, pick } = useT();
    const inProjects = (plan?.projects ?? []).filter((p) => p.status === 'active');
    const notInProjects = Math.max(0, (plan?.total_amount ?? 0) - inProjects.reduce((s, p) => s + p.amount, 0));
    const rooms = [...(plan?.allocations ?? [])].sort((a, b) => a.category_id - b.category_id).map((a) => ({
        id: a.category_id,
        label: pick(a.category, 'short'),
        percent: a.percent,
        amount: formatEur(a.amount, locale),
        pattern: patternFor(a.category),
        // Step two drawn inside the room: dashed = planned, solid = money already in use.
        budget: a.amount,
        parts: inProjects.filter((p) => p.category_id === a.category_id).map((p) => ({ id: p.project_id, v: p.amount, locked: p.locked })),
    }));
    const categoryOf = Object.fromEntries((plan?.allocations ?? []).map((a) => [a.category_id, a.category]));
    // Money in use in a project REM moved to a category this plan does not have: the plan must be sent again.
    const moved = inProjects.filter((p) => p.locked && !(p.category_id in categoryOf));
    const planLabel = t('plan.aria', { list: rooms.map((r) => `${r.label} ${r.percent}%`).join(', ') });

    return (
        <PortalLayout title={t('dashboard.title')}>
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
                <div>
                    {plan ? (
                        <>
                            <section aria-labelledby="capital-h">
                                <h2 id="capital-h" className="label-caps">
                                    {t('dashboard.capital')}
                                </h2>
                                <p className="figure mt-1 text-[clamp(44px,13vw,64px)] leading-none font-extrabold">
                                    {formatNumber(plan.capital, locale)}
                                    <span className="ml-[0.12em] font-bold text-ink-2">€</span>
                                </p>
                                {capital && capital !== plan.capital && (
                                    <p className="mt-3 border-l-4 border-accent bg-surface-2 px-3 py-2 text-sm text-ink">
                                        {t('plan.capital_changed', { from: formatEur(plan.capital, locale), to: formatEur(capital, locale) })}{' '}
                                        <Link href="/portal/plan" className="font-bold underline underline-offset-2">
                                            {t('dashboard.edit_plan')}
                                        </Link>
                                    </p>
                                )}
                                {moved.map((p) => (
                                    <p key={p.project_id} className="mt-3 border-l-4 border-accent bg-surface-2 px-3 py-2 text-sm text-ink">
                                        {t('dashboard.project_moved', { project: p.name })}{' '}
                                        <Link href="/portal/plan" className="font-bold underline underline-offset-2">
                                            {t('dashboard.edit_plan')}
                                        </Link>
                                    </p>
                                ))}
                                <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 border-y border-line py-4">
                                    <span className="figure row-span-2 text-[28px]">{formatPct(plan.weighted_return)}</span>
                                    <span className="text-base font-semibold">{t('dashboard.avg_return')}</span>
                                    <span className="text-sm leading-snug text-ink-2">{t('dashboard.avg_return_note')}</span>
                                </div>
                            </section>

                            <section className="mt-10" aria-labelledby="plan-h">
                                <div className="mb-4 flex items-baseline justify-between gap-3">
                                    <h2 id="plan-h" className="type-h3">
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
                                        <li key={r.id} className="inline-flex items-center gap-2 text-sm text-ink-2">
                                            <span className={`swatch ${r.pattern}`} aria-hidden="true" />
                                            {r.label} <span className="tabular-nums">{r.percent}%</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            <section className="mt-10" aria-labelledby="projects-h">
                                <div className="mb-2 flex items-baseline justify-between gap-3">
                                    <h2 id="projects-h" className="type-h3">
                                        {t('dashboard.projects_title')}
                                    </h2>
                                    <Link prefetch href="/portal/plan?step=projects" className="link">
                                        {t('dashboard.projects_edit')} <ArrowRightIcon aria-hidden="true" />
                                    </Link>
                                </div>
                                {inProjects.length === 0 ? (
                                    <p className="text-base text-ink-2">{t('dashboard.projects_empty')}</p>
                                ) : (
                                    <ul>
                                        {inProjects.map((p) => (
                                            <li key={p.project_id} className="border-t border-line last:border-b">
                                                <Link prefetch href={`/portal/projects/${p.project_id}`} className="flex min-h-14 items-center gap-3 py-3 hover:bg-surface-2/60">
                                                    <span className={`swatch self-start mt-1 ${patternFor(categoryOf[p.category_id] ?? { id: p.category_id })}`} aria-hidden="true" />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block font-bold text-ink [overflow-wrap:anywhere]">{p.name}</span>
                                                        {p.locked && (
                                                            <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-ink-2">
                                                                <LockSimpleIcon className="text-accent" aria-hidden="true" /> {t('dashboard.locked')}
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className="mono text-lg text-ink">{formatEur(p.amount, locale)}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {notInProjects > 0 && <p className="mt-3 text-sm text-ink-2">{t('dashboard.projects_rest', { n: formatEur(notInProjects, locale) })}</p>}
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
                                <h2 id="status-h" className="type-h3">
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
                                            className={`border-t-2 pt-2.5 text-sm leading-snug ${
                                                st === 'done' ? 'border-ink text-ink' : st === 'now' ? 'border-accent font-medium text-ink' : 'border-dashed border-line-2 text-ink-3'
                                            }`}
                                        >
                                            {t(`dashboard.step.${s}`)}
                                        </li>
                                    );
                                })}
                            </ol>
                            {plan.status === 'reviewed' && plan.reviewed_at ? (
                                <p className="mt-3 text-sm text-ink-2">{t('plan.reviewed_caption', { date: formatDayMonth(plan.reviewed_at, locale) })}</p>
                            ) : (
                                plan.submitted_at && <p className="mt-3 text-sm text-ink-2">{t('plan.sent_caption', { date: formatDayMonth(plan.submitted_at, locale) })}</p>
                            )}
                        </section>
                    )}

                    <section aria-labelledby="portfolio-h">
                        <h2 id="portfolio-h" className="mb-2 type-h3">
                            {t('dashboard.portfolio')}
                        </h2>
                        <dl>
                            <Row label={t('dashboard.active_projects')}>{stats.active}</Row>
                            <Row label={t('dashboard.completed_projects')}>{stats.completed}</Row>
                            <Row label={t('dashboard.categories')}>{plan?.allocations.length ?? 0}</Row>
                            <Row label={t('dashboard.demo_profit')}>{formatEur(stats.demo_profit, locale)}</Row>
                        </dl>
                    </section>

                    <section aria-labelledby="activity-h">
                        <div className="mb-2 flex items-baseline justify-between gap-3">
                            <h2 id="activity-h" className="type-h3">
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
                                        <Link prefetch href={`/portal/projects/${u.project.id}`} className="grid min-h-12 grid-cols-[60px_1fr] gap-3 py-3 hover:bg-surface-2/60">
                                            <time dateTime={u.published_at} className="mono pt-0.5 text-sm text-ink-3 uppercase">
                                                {formatDayMonth(u.published_at, locale)}
                                            </time>
                                            <span>
                                                <span className="block text-base font-medium text-ink">{u.project.name}</span>
                                                <span className="mt-0.5 block text-base text-ink-2">{pick(u, 'title')}</span>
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
