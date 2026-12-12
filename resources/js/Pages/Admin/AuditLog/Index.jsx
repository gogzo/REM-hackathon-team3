import { router } from '@inertiajs/react';
import DataTable from '@/Components/DataTable';
import Pagination from '@/Components/Pagination';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { localeTag } from '@/lib/format';

export default function AuditLogIndex({ logs, filters, users, actions }) {
    const { t, locale } = useT();
    const time = (iso) => new Intl.DateTimeFormat(localeTag(locale), { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
    const filter = (key, value) => router.get('/admin/audit-log', Object.fromEntries(Object.entries({ ...filters, [key]: value }).filter(([, v]) => v)), { preserveScroll: true });

    const columns = [
        { key: 'time', label: t('admin.audit.time'), className: 'whitespace-nowrap', render: (l) => time(l.created_at) },
        { key: 'user', label: t('admin.audit.user'), render: (l) => l.user?.name ?? '—' },
        { key: 'action', label: t('admin.audit.action'), render: (l) => <code className="rounded bg-ivory-100 px-1.5 py-0.5 text-xs">{l.action}</code> },
        { key: 'subject', label: t('admin.audit.subject'), render: (l) => l.subject ?? '—' },
        {
            key: 'changes', wide: true,
            label: t('admin.audit.changes'),
            render: (l) =>
                l.changes ? (
                    <details>
                        <summary className="cursor-pointer text-champagne-700">{t('admin.audit.show')}</summary>
                        <pre className="mt-2 max-w-md overflow-x-auto rounded-lg bg-ivory-50 p-2 text-xs">{JSON.stringify(l.changes, null, 2)}</pre>
                    </details>
                ) : (
                    '—'
                ),
        },
        { key: 'ip', label: 'IP', className: 'text-navy-600' },
    ];

    return (
        <AdminLayout title={t('admin.nav.audit')}>
            <div className="mb-4 flex flex-wrap gap-3">
                <label className="flex items-center gap-2 text-sm">
                    <span className="text-navy-600">{t('admin.audit.user')}</span>
                    <select className="input w-auto" value={filters.user} onChange={(e) => filter('user', e.target.value)}>
                        <option value="">{t('admin.all')}</option>
                        {users.map((u) => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <span className="text-navy-600">{t('admin.audit.action')}</span>
                    <select className="input w-auto" value={filters.action} onChange={(e) => filter('action', e.target.value)}>
                        <option value="">{t('admin.all')}</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>{a}</option>
                        ))}
                    </select>
                </label>
            </div>
            <DataTable columns={columns} rows={logs.data} caption={t('admin.nav.audit')} empty={t('admin.audit.empty')} />
            <Pagination meta={logs.meta} links={logs.links} />
        </AdminLayout>
    );
}
