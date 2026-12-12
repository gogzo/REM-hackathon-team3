import { Head, Link, usePage } from '@inertiajs/react';
import { BarChart3, Building, LayoutDashboard, LogOut, UserRound, Wallet } from 'lucide-react';
import Brand from '@/Components/Brand';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import LanguageSwitch from '@/Components/LanguageSwitch';
import Toast from '@/Components/Toast';
import useT from '@/hooks/useT';

export const PORTAL_NAV = [
    { href: '/portal', key: 'nav.home', icon: LayoutDashboard, exact: true },
    { href: '/portal/plan', key: 'nav.investments', icon: Wallet },
    { href: '/portal/projects', key: 'nav.projects', icon: Building },
    { href: '/portal/analytics', key: 'nav.analytics', icon: BarChart3 },
    { href: '/portal/profile', key: 'nav.profile', icon: UserRound },
];

const isActive = (url, item) => {
    const path = url.split('?')[0];
    return item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
};

export default function PortalLayout({ title, children }) {
    const { url, props } = usePage();
    const { t } = useT();
    const firstName = props.auth?.user?.first_name;

    return (
        <div className="min-h-screen bg-ivory-50">
            <Head title={title} />
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
                {t('common.skip_to_content')}
            </a>
            <Toast />

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-950 px-5 py-6 text-ivory-100 lg:flex">
                <Brand />
                <div className="mt-6 h-px bg-champagne-400/25" />
                <nav aria-label={t('nav.main')} className="mt-6 flex-1 space-y-1">
                    {PORTAL_NAV.map((item) => {
                        const active = isActive(url, item);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors ${
                                    active ? 'bg-navy-800 text-ivory-50' : 'text-ivory-100/75 hover:bg-navy-900 hover:text-ivory-50'
                                }`}
                            >
                                {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-champagne-400" aria-hidden="true" />}
                                <item.icon className="size-4.5" aria-hidden="true" />
                                {t(item.key)}
                            </Link>
                        );
                    })}
                </nav>
                <div className="space-y-4 border-t border-ivory-50/10 pt-5">
                    <LanguageSwitch />
                    <Link href="/logout" method="post" as="button" className="flex min-h-11 items-center gap-3 px-3 text-sm text-ivory-100/75 hover:text-ivory-50">
                        <LogOut className="size-4.5" aria-hidden="true" />
                        {t('auth.logout')}
                    </Link>
                </div>
            </aside>

            <div className="lg:pl-64">
                {/* Phone: one compact row (mark, greeting + title, language) and the demo badge; desktop: title row only. */}
                <header className="bg-navy-950 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-4 text-ivory-50 lg:bg-transparent lg:px-10 lg:pt-10 lg:pb-2 lg:text-navy-900">
                    <div className="mx-auto max-w-[1100px]">
                        <div className="flex items-center gap-3 lg:items-end lg:justify-between">
                            <span className="lg:hidden">
                                <Brand markOnly />
                            </span>
                            <div className="min-w-0 flex-1">
                                {firstName && <p className="truncate text-xs text-ivory-100/75 lg:text-sm lg:text-navy-600">{t('portal.welcome', { name: firstName })}</p>}
                                <h1 className="line-clamp-2 font-display text-2xl leading-tight font-semibold lg:mt-1 lg:text-4xl">{title}</h1>
                            </div>
                            <span className="shrink-0 lg:hidden">
                                <LanguageSwitch />
                            </span>
                            <span className="hidden lg:block">
                                <DemoBadge onLight />
                            </span>
                        </div>
                        <div className="mt-3 lg:hidden">
                            <DemoBadge />
                        </div>
                    </div>
                </header>

                <main id="main" className="mx-auto max-w-[1100px] px-4 pt-5 pb-28 lg:px-10 lg:pb-12">
                    {children}
                    <Credit className="mt-12" />
                </main>
            </div>

            {/* Mobile bottom navigation */}
            <nav
                aria-label={t('nav.main')}
                className="fixed inset-x-0 bottom-0 z-30 border-t border-ivory-50/10 bg-navy-950 pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
                <ul className="grid grid-cols-5">
                    {PORTAL_NAV.map((item) => {
                        const active = isActive(url, item);
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] ${
                                        active ? 'font-semibold text-champagne-400' : 'text-ivory-100/70'
                                    }`}
                                >
                                    {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-champagne-400" aria-hidden="true" />}
                                    <item.icon className="size-5" aria-hidden="true" />
                                    {t(item.key)}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
}
