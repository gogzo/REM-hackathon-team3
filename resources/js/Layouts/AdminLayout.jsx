import { ClipboardTextIcon, FoldersIcon, GaugeIcon, ScrollIcon, ShapesIcon, SignOutIcon, UsersIcon } from '@phosphor-icons/react';
import { Head, Link, usePage } from '@inertiajs/react';
import Brand from '@/Components/Brand';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import LanguageSwitch from '@/Components/LanguageSwitch';
import Toast from '@/Components/Toast';
import useT from '@/hooks/useT';

const NAV = [
    { href: '/admin', key: 'admin.nav.overview', icon: GaugeIcon, exact: true },
    { href: '/admin/plans', key: 'admin.nav.plans', icon: ClipboardTextIcon },
    { href: '/admin/investors', key: 'admin.nav.investors', icon: UsersIcon },
    { href: '/admin/categories', key: 'admin.nav.categories', icon: ShapesIcon },
    { href: '/admin/projects', key: 'admin.nav.projects', icon: FoldersIcon },
    { href: '/admin/audit-log', key: 'admin.nav.audit', icon: ScrollIcon },
];

/** Internal tool: always the light theme, denser than the investor portal. */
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
            className={`relative flex min-h-11 shrink-0 items-center gap-3 px-3 text-sm whitespace-nowrap transition-colors ${
                active(item) ? 'bg-surface-2 font-medium text-ink lg:bg-transparent' : 'text-ink-3 hover:text-ink'
            }`}
        >
            {active(item) && <span className="absolute inset-y-2.5 left-0 hidden w-0.5 bg-ink lg:block" aria-hidden="true" />}
            <item.icon className="text-[19px]" aria-hidden="true" />
            {t(item.key)}
        </Link>
    ));

    return (
        <div data-theme="light" className="min-h-dvh bg-bg text-ink">
            <Head title={title} />
            <Toast />
            <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
                <span className="px-2">
                    <Brand />
                </span>
                <p className="mt-2 px-2 text-[13px] text-ink-3">{t('admin.area')}</p>
                <nav aria-label={t('nav.main')} className="mt-8 grid flex-1 content-start gap-0.5">
                    {links}
                </nav>
                <div className="grid gap-3 border-t border-line px-2 pt-4">
                    <LanguageSwitch className="justify-self-start" />
                    <Link href="/logout" method="post" as="button" className="flex min-h-11 items-center gap-3 text-sm text-ink-3 hover:text-ink">
                        <SignOutIcon aria-hidden="true" />
                        {t('auth.logout')}
                    </Link>
                </div>
            </aside>

            <header className="border-b border-line bg-surface px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] lg:hidden">
                <div className="flex items-center justify-between">
                    <Brand compact />
                    <div className="flex items-center gap-1">
                        <LanguageSwitch />
                        <Link href="/logout" method="post" as="button" className="grid size-11 place-items-center" aria-label={t('auth.logout')}>
                            <SignOutIcon aria-hidden="true" />
                        </Link>
                    </div>
                </div>
                <nav aria-label={t('nav.main')} className="-mx-4 mt-2 flex gap-1 overflow-x-auto px-4 pb-2">
                    {links}
                </nav>
            </header>

            <main className="px-4 py-6 lg:ml-[248px] lg:px-10 lg:py-10">
                <div className="mx-auto max-w-[1120px]">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <h1 className="text-[30px] leading-tight font-normal tracking-[-0.025em] text-ink">{title}</h1>
                        <div className="flex flex-wrap items-center gap-3">
                            {actions}
                            <DemoBadge />
                        </div>
                    </div>
                    {children}
                    <Credit className="mt-12" />
                </div>
            </main>
        </div>
    );
}
