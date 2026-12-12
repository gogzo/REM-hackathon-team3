import { Link } from '@inertiajs/react';
import DataTable from '@/Components/DataTable';
import Pagination from '@/Components/Pagination';
import PlanStatusChip from '@/Components/PlanStatusChip';
import StatusFilter from '@/Components/StatusFilter';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatDate, formatEur } from '@/lib/format';

export default function PlansIndex({ plans, filters }) {
    const { t, locale, pick } = useT();

    const columns = [
        {
            key: 'investor',
            label: t('admin.plans.investor'),
            render: (p) => (
                <Link href={`/admin/plans/${p.id}`} className="font-medium text-navy-900 underline-offset-4 hover:underline">
                    {p.investor.name}
                    <span className="block text-xs font-normal text-navy-600">{p.investor.email}</span>
                </Link>
            ),
        },
        { key: 'capital', label: t('plan.capital'), align: 'right', render: (p) => formatEur(p.capital, locale) },
        {
            key: 'allocation', wide: true,
            label: t('admin.plans.allocation'),
            className: 'text-navy-600',
            render: (p) => p.allocations.map((a) => `${pick(a.category, 'short')} ${a.percent}%`).join(' · '),
        },
        { key: 'submitted', label: t('admin.plans.submitted'), render: (p) => formatDate(p.submitted_at, locale) },
        { key: 'status', label: t('projects.status'), render: (p) => <PlanStatusChip plan={p} withDate={false} /> },
    ];

    return (
        <AdminLayout title={t('admin.nav.plans')} actions={<StatusFilter path="/admin/plans" value={filters.status} options={['submitted', 'reviewed']} labelKey="plan.status" />}>
            <DataTable columns={columns} rows={plans.data} caption={t('admin.nav.plans')} />
            <Pagination meta={plans.meta} links={plans.links} />
        </AdminLayout>
    );
}
