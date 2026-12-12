import { Head, Link, usePage } from '@inertiajs/react';
import { ClipboardList, FolderKanban, Gauge, LogOut, ScrollText, Shapes, Users } from 'lucide-react';
import Brand from '@/Components/Brand';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import LanguageSwitch from '@/Components/LanguageSwitch';
import Toast from '@/Components/Toast';
import useT from '@/hooks/useT';

const NAV = [
    { href: '/admin', key: 'admin.nav.overview', icon: Gauge, exact: true },
    { href: '/admin/plans', key: 'admin.nav.plans', icon: ClipboardList },
    { href: '/admin/investors', key: 'admin.nav.investors', icon: Users },
    { href: '/admin/categories', key: 'admin.nav.categories', icon: Shapes },
    { href: '/admin/projects', key: 'admin.nav.projects', icon: FolderKanban },
    { href: '/admin/audit-log', key: 'admin.nav.audit', icon: ScrollText },
];

export default function AdminLayout({ title, actions, children }) {
    const { url } = usePage();
    const { t } = useT();
    const path = url.split('?')[0];
    const active = (item) => (item.exact ? path === item.href : path.startsWith(item.href));

    const links = NAV.map((item) => (
        <Link
            key={item.href}
            href={item.href}
            aria-current={active(item) ? 'page' : undefined}
            className={`flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm whitespace-nowrap ${
                active(item) ? 'bg-navy-800 text-ivory-50' : 'text-ivory-100/75 hover:bg-navy-900 hover:text-ivory-50'
            }`}
        >
            <item.icon className="size-4.5" aria-hidden="true" />
            {t(item.key)}
        </Link>
    ));

    return (
        <div className="min-h-screen bg-ivory-50">
            <Head title={title} />
            <Toast />
            <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy-950 px-5 py-6 text-ivory-100 lg:flex">
                <Brand />
                <p className="mt-4 label-caps text-champagne-400">{t('admin.area')}</p>
                <nav aria-label={t('nav.main')} className="mt-6 flex-1 space-y-1">
                    {links}
                </nav>
                <div className="space-y-4 border-t border-ivory-50/10 pt-5">
                    <LanguageSwitch />
                    <Link href="/logout" method="post" as="button" className="flex min-h-11 items-center gap-3 px-3 text-sm text-ivory-100/75 hover:text-ivory-50">
                        <LogOut className="size-4.5" aria-hidden="true" />
                        {t('auth.logout')}
                    </Link>
                </div>
            </aside>

            <header className="bg-navy-950 px-4 pt-4 pb-2 text-ivory-100 lg:hidden">
                <div className="flex items-center justify-between">
                    <Brand compact />
                    <div className="flex items-center gap-2">
                        <LanguageSwitch />
                        <Link href="/logout" method="post" as="button" className="p-2" aria-label={t('auth.logout')}>
                            <LogOut className="size-5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
                <nav aria-label={t('nav.main')} className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4 pb-2">
                    {links}
                </nav>
            </header>

            <main className="px-4 py-6 lg:ml-64 lg:px-10 lg:py-10">
                <div className="mx-auto max-w-[1100px]">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <h1 className="font-display text-3xl font-semibold text-navy-900">{title}</h1>
                        <div className="flex flex-wrap items-center gap-3">
                            {actions}
                            <DemoBadge className="border-champagne-500 text-champagne-700" />
                        </div>
                    </div>
                    {children}
                    <Credit className="mt-12" />
                </div>
            </main>
        </div>
    );
}
