import { Link, router } from '@inertiajs/react';
import { PlusIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import ConfirmDialog from '@/Components/ConfirmDialog';
import DataTable from '@/Components/DataTable';
import Pagination from '@/Components/Pagination';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatEur } from '@/lib/format';

export default function InvestorsIndex({ investors, filters }) {
    const { t, locale } = useT();
    const [q, setQ] = useState(filters.q);
    const [toggling, setToggling] = useState(null);

    const columns = [
        { key: 'name', label: t('profile.name'), render: (i) => <span className="font-medium">{i.name}</span> },
        { key: 'email', label: t('auth.email') },
        { key: 'capital', label: t('admin.investors.capital'), align: 'right', render: (i) => <span className="tabular-nums">{i.capital ? formatEur(i.capital, locale) : '—'}</span> },
        { key: 'locale', label: t('profile.language'), render: (i) => i.locale.toUpperCase() },
        { key: 'plan', label: t('admin.investors.plan'), render: (i) => (i.plan_status ? t(`plan.status.${i.plan_status}`) : '—') },
        {
            key: 'active',
            label: t('admin.investors.access'),
            render: (i) => <span className={i.is_active ? 'text-pos' : 'text-warn'}>{i.is_active ? t('admin.investors.enabled') : t('admin.investors.disabled')}</span>,
        },
        {
            key: 'actions',
            label: <span className="sr-only">{t('admin.actions')}</span>,
            align: 'right',
            render: (i) => (
                <div className="flex justify-end gap-2">
                    <Link prefetch href={`/admin/investors/${i.id}/edit`} className="btn-secondary min-h-9 px-3 text-sm">
                        {t('common.edit')}
                    </Link>
                    <button type="button" onClick={() => setToggling(i)} className="btn-secondary min-h-9 px-3 text-sm">
                        {i.is_active ? t('admin.investors.disable') : t('admin.investors.enable')}
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            title={t('admin.nav.investors')}
            actions={
                <Link prefetch href="/admin/investors/create" className="btn-primary">
                    <PlusIcon aria-hidden="true" /> {t('admin.investors.new')}
                </Link>
            }
        >
            <form onSubmit={(e) => (e.preventDefault(), router.get('/admin/investors', q ? { q } : {}))} className="mb-4 flex max-w-md gap-2">
                <label htmlFor="investor-search" className="sr-only">{t('admin.search')}</label>
                <input id="investor-search" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('admin.investors.search')} />
                <button type="submit" className="btn-secondary">{t('admin.search')}</button>
            </form>
            <DataTable columns={columns} rows={investors.data} caption={t('admin.nav.investors')} />
            <Pagination meta={investors.meta} links={investors.links} />
            <ConfirmDialog
                open={!!toggling}
                title={toggling?.is_active ? t('admin.investors.disable_title', { name: toggling?.name }) : t('admin.investors.enable_title', { name: toggling?.name })}
                text={toggling?.is_active ? t('admin.investors.disable_text') : null}
                confirmLabel={toggling?.is_active ? t('admin.investors.disable') : t('admin.investors.enable')}
                onCancel={() => setToggling(null)}
                onConfirm={() => router.patch(`/admin/investors/${toggling.id}/toggle`, {}, { preserveScroll: true, onFinish: () => setToggling(null) })}
            />
        </AdminLayout>
    );
}
