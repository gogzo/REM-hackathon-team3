import { Link } from '@inertiajs/react';
import { ArrowRight, PieChart } from 'lucide-react';
import AllocationDonut from '@/Components/AllocationDonut';
import Card from '@/Components/Card';
import CategoryReturnList from '@/Components/CategoryReturnList';
import Disclaimer from '@/Components/Disclaimer';
import EmptyState from '@/Components/EmptyState';
import FigureTag from '@/Components/FigureTag';
import PlanStatusChip from '@/Components/PlanStatusChip';
import StatTile from '@/Components/StatTile';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDate, formatEur, formatPct } from '@/lib/format';

export default function Dashboard({ plan, stats, updates }) {
    const { t, locale, pick } = useT();

    return (
        <PortalLayout title={t('dashboard.title')}>
            <div className="space-y-5">
                {plan ? (
                    <section className="rounded-2xl bg-navy-900 p-6 text-ivory-50 sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <p className="label-caps text-champagne-400">{t('dashboard.capital')}</p>
                            <PlanStatusChip plan={plan} />
                        </div>
                        <p className="figure mt-2 text-5xl sm:text-6xl">{formatEur(plan.capital, locale)}</p>
                        <div className="mt-6 h-px bg-champagne-400/30" />
                        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-sm text-ivory-100/80">{t('dashboard.avg_return')}</p>
                                <p className="figure mt-1 text-3xl text-emerald-300">{formatPct(plan.weighted_return)}</p>
                            </div>
                            <FigureTag type="simulated" className="border-champagne-400/70 text-champagne-400" />
                        </div>
                        <p className="mt-3 text-xs text-ivory-100/70">{t('figure.disclaimer')}</p>
                    </section>
                ) : (
                    <EmptyState
                        icon={PieChart}
                        title={t('dashboard.no_plan_title')}
                        text={t('dashboard.no_plan_text')}
                        action={
                            <Link href="/portal/plan" className="btn-primary">
                                {t('dashboard.create_plan')}
                            </Link>
                        }
                    />
                )}

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatTile label={t('dashboard.active_projects')} value={stats.active} />
                    <StatTile label={t('dashboard.completed_projects')} value={stats.completed} />
                    <StatTile label={t('dashboard.categories')} value={plan?.allocations.length ?? 0} />
                    <StatTile label={t('dashboard.demo_profit')} value={formatEur(stats.demo_profit, locale)} tag="simulated" positive />
                </div>

                {plan && (
                    <div className="grid gap-5 lg:grid-cols-2">
                        <Card title={t('dashboard.allocation')}>
                            <AllocationDonut allocations={plan.allocations} />
                        </Card>
                        <Card
                            title={t('dashboard.returns_by_category')}
                            action={
                                <Link href="/portal/analytics" className="text-sm text-champagne-700 underline-offset-4 hover:underline">
                                    {t('dashboard.all_analytics')}
                                </Link>
                            }
                        >
                            <CategoryReturnList categories={plan.allocations.map((a) => a.category)} />
                            <Disclaimer className="mt-4" />
                        </Card>
                    </div>
                )}

                <Card title={t('dashboard.latest_activity')}>
                    {updates.length === 0 ? (
                        <p className="text-sm text-navy-600">{t('dashboard.no_activity')}</p>
                    ) : (
                        <ol className="divide-y divide-ivory-200">
                            {updates.map((u) => (
                                <li key={u.id} className="py-3 first:pt-0 last:pb-0">
                                    <Link href={`/portal/projects/${u.project.id}`} className="group flex items-start justify-between gap-4">
                                        <span className="text-sm">
                                            <span className="font-medium text-navy-900 group-hover:underline">{u.project.name}</span>
                                            <span className="text-navy-600"> — {pick(u, 'title')}</span>
                                        </span>
                                        <time dateTime={u.published_at} className="shrink-0 text-xs text-navy-600">
                                            {formatDate(u.published_at, locale)}
                                        </time>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    )}
                </Card>

                <div className="flex justify-center">
                    <Link href="/portal/projects" className="btn-secondary">
                        {t('dashboard.view_projects')} <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </PortalLayout>
    );
}
