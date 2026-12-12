import { Link, useForm } from '@inertiajs/react';
import { ArrowLeftIcon, CheckCircleIcon } from '@phosphor-icons/react';
import Card from '@/Components/Card';
import DataTable from '@/Components/DataTable';
import Field from '@/Components/Field';
import FigureTag from '@/Components/FigureTag';
import PlanStatusChip from '@/Components/PlanStatusChip';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatDate, formatEur, formatPct } from '@/lib/format';

export default function PlanShow({ plan }) {
    const { t, locale, pick } = useT();
    const form = useForm({ admin_note: plan.admin_note ?? '' });
    const reviewed = plan.status === 'reviewed';

    const columns = [
        { key: 'category', label: t('analytics.col.category'), render: (a) => pick(a.category, 'name') },
        { key: 'percent', label: t('admin.plans.share'), align: 'right', render: (a) => `${a.percent}%` },
        { key: 'amount', label: t('analytics.col.amount'), align: 'right', render: (a) => formatEur(a.amount, locale) },
        { key: 'historical', label: <>{t('analytics.col.historical')} <FigureTag type="historical" /></>, align: 'right', render: (a) => formatPct(a.category.historical_return) },
        { key: 'contribution', label: <>{t('analytics.col.contribution')} <FigureTag type="simulated" /></>, align: 'right', render: (a) => formatPct(a.contribution) },
    ];

    return (
        <AdminLayout title={plan.investor.name}>
            <Link href="/admin/plans" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-accent-ink hover:underline">
                <ArrowLeftIcon aria-hidden="true" /> {t('admin.plans.back')}
            </Link>

            <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <div className="space-y-5">
                    <Card>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-sm text-ink-2">{plan.investor.email}</p>
                                <p className="figure mt-2 text-4xl">{formatEur(plan.capital, locale)}</p>
                            </div>
                            <PlanStatusChip plan={plan} />
                        </div>
                        <p className="mt-4 flex items-center gap-2 text-sm text-ink-2">
                            {t('dashboard.avg_return')}: <span className="font-semibold text-pos">{formatPct(plan.weighted_return)}</span>
                            <FigureTag type="simulated" />
                        </p>
                    </Card>
                    <DataTable columns={columns} rows={plan.allocations.map((a) => ({ ...a, id: a.category.id }))} caption={t('admin.plans.allocation')} />
                    {plan.projects?.length > 0 ? (
                        <DataTable
                            columns={[
                                { key: 'name', label: t('admin.plans.project'), render: (p) => <span className="font-semibold">{p.name}</span> },
                                {
                                    key: 'category',
                                    label: t('analytics.col.category'),
                                    render: (p) => pick(plan.allocations.find((a) => a.category.id === p.category_id)?.category ?? {}, 'name') || '—',
                                },
                                {
                                    key: 'state',
                                    label: t('projects.status'),
                                    render: (p) =>
                                        p.status === 'completed' ? t('projects.status.completed') : p.funds_in_use ? t('plan.legend_in_use') : t('plan.project_open'),
                                },
                                { key: 'amount', label: t('analytics.col.amount'), align: 'right', render: (p) => <span className="tabular-nums">{formatEur(p.amount, locale)}</span> },
                            ]}
                            rows={plan.projects}
                            caption={t('admin.plans.projects')}
                        />
                    ) : (
                        <p className="text-sm text-ink-2">{t('admin.plans.no_projects')}</p>
                    )}
                </div>

                <Card title={t('admin.plans.review')}>
                    {reviewed && (
                        <p className="mb-4 flex gap-2 bg-pos/10 p-3 text-sm text-pos">
                            <CheckCircleIcon className="shrink-0" aria-hidden="true" />
                            {t('admin.plans.reviewed_by', { name: plan.reviewer ?? '—', date: formatDate(plan.reviewed_at, locale) })}
                        </p>
                    )}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.put(`/admin/plans/${plan.id}/review`, { preserveScroll: true });
                        }}
                        className="space-y-4"
                    >
                        <Field form={form} name="admin_note" as="textarea" label={t('admin.plans.note')} hint={t('admin.plans.note_hint')} />
                        <button type="submit" disabled={form.processing} className="btn-primary w-full">
                            {reviewed ? t('admin.plans.update_review') : t('admin.plans.mark_reviewed')}
                        </button>
                    </form>
                </Card>
            </div>
        </AdminLayout>
    );
}
