import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import DataTable from '@/Components/DataTable';
import DeleteButton from '@/Components/DeleteButton';
import Pagination from '@/Components/Pagination';
import ProjectStatusPill from '@/Components/ProjectStatusPill';
import StatusFilter from '@/Components/StatusFilter';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatEur, formatPct } from '@/lib/format';

export default function ProjectsIndex({ projects, filters }) {
    const { t, locale, pick } = useT();

    const columns = [
        {
            key: 'name',
            label: t('admin.field.name'),
            render: (p) => (
                <Link href={`/admin/projects/${p.id}/edit`} className="font-medium underline-offset-4 hover:underline">
                    {p.name}
                    <span className="block text-xs font-normal text-navy-600">{pick(p, 'location')}</span>
                </Link>
            ),
        },
        { key: 'category', label: t('analytics.col.category'), render: (p) => pick(p.category, 'short') },
        { key: 'status', label: t('projects.status'), render: (p) => <ProjectStatusPill status={p.status} /> },
        { key: 'invested', label: t('projects.invested'), align: 'right', render: (p) => formatEur(p.invested, locale) },
        { key: 'return', label: t('admin.projects.return'), align: 'right', render: (p) => formatPct(p.status === 'completed' ? p.actual_return : p.target_return) },
        { key: 'updates', label: t('admin.projects.updates'), align: 'right', render: (p) => p.updates_count },
        {
            key: 'actions',
            label: <span className="sr-only">{t('admin.actions')}</span>,
            align: 'right',
            render: (p) => (
                <div className="flex justify-end gap-2">
                    <Link href={`/admin/projects/${p.id}/edit`} className="btn-secondary min-h-9 px-3 text-xs">{t('common.edit')}</Link>
                    <DeleteButton url={`/admin/projects/${p.id}`} name={p.name} />
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            title={t('admin.nav.projects')}
            actions={
                <>
                    <StatusFilter path="/admin/projects" value={filters.status} options={['active', 'completed']} labelKey="projects.status" />
                    <Link href="/admin/projects/create" className="btn-primary">
                        <Plus className="size-4" aria-hidden="true" /> {t('admin.projects.new')}
                    </Link>
                </>
            }
        >
            <DataTable columns={columns} rows={projects.data} caption={t('admin.nav.projects')} />
            <Pagination meta={projects.meta} links={projects.links} />
        </AdminLayout>
    );
}
