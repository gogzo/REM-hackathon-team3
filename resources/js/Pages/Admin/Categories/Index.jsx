import { Link } from '@inertiajs/react';
import { PlusIcon } from '@phosphor-icons/react';
import CategoryIcon from '@/Components/CategoryIcon';
import DataTable from '@/Components/DataTable';
import DeleteButton from '@/Components/DeleteButton';
import FigureTag from '@/Components/FigureTag';
import FormErrorBanner from '@/Components/FormErrorBanner';
import Pagination from '@/Components/Pagination';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatPct } from '@/lib/format';

export default function CategoriesIndex({ categories }) {
    const { t } = useT();

    const columns = [
        { key: 'order', label: t('admin.categories.order'), render: (c) => c.sort_order },
        {
            key: 'name',
            label: t('analytics.col.category'),
            render: (c) => (
                <span className="flex items-center gap-2">
                    <CategoryIcon name={c.icon} className="size-4 text-ink-2" />
                    <span>
                        {c.name_mk}
                        <span className="block text-sm text-ink-2">{c.name_en}</span>
                    </span>
                </span>
            ),
        },
        { key: 'return', label: <>{t('analytics.col.historical')} <FigureTag type="historical" /></>, align: 'right', render: (c) => formatPct(c.historical_return) },
        { key: 'projects', label: t('admin.nav.projects'), align: 'right', render: (c) => c.projects_count },
        { key: 'active', label: t('admin.active'), render: (c) => (c.is_active ? t('common.yes') : t('common.no')) },
        {
            key: 'actions',
            label: <span className="sr-only">{t('admin.actions')}</span>,
            align: 'right',
            render: (c) => (
                <div className="flex justify-end gap-2">
                    <Link prefetch href={`/admin/categories/${c.id}/edit`} className="btn-secondary min-h-9 px-3 text-sm">{t('common.edit')}</Link>
                    <DeleteButton url={`/admin/categories/${c.id}`} name={c.name_mk} />
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            title={t('admin.nav.categories')}
            actions={
                <Link prefetch href="/admin/categories/create" className="btn-primary">
                    <PlusIcon aria-hidden="true" /> {t('admin.categories.new')}
                </Link>
            }
        >
            <FormErrorBanner />
            <DataTable columns={columns} rows={categories.data} caption={t('admin.nav.categories')} />
            <Pagination meta={categories.meta} links={categories.links} />
        </AdminLayout>
    );
}
