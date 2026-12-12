import { BlueprintIcon, BuildingsIcon, ChartBarIcon, HouseLineIcon, SignOutIcon, UserCircleIcon } from '@phosphor-icons/react';
import { Head, Link, usePage } from '@inertiajs/react';
import Brand from '@/Components/Brand';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import LanguageSwitch from '@/Components/LanguageSwitch';
import TabBar from '@/Components/TabBar';
import Toast from '@/Components/Toast';
import useT from '@/hooks/useT';

export const PORTAL_NAV = [
    { href: '/portal', key: 'nav.home', icon: HouseLineIcon, exact: true },
    { href: '/portal/plan', key: 'nav.investments', icon: BlueprintIcon },
    { href: '/portal/projects', key: 'nav.projects', icon: BuildingsIcon },
    { href: '/portal/analytics', key: 'nav.analytics', icon: ChartBarIcon },
    { href: '/portal/profile', key: 'nav.profile', icon: UserCircleIcon },
];

const isActive = (url, item) => {
    const path = url.split('?')[0];
    return item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
};

const initials = (user) => (user?.name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'R';

/** `back` = optional link rendered above the title (detail pages). */
export default function PortalLayout({ title, back, children }) {
    const { url, props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;

    return (
        <div className="min-h-dvh bg-bg text-ink">
            <Head title={title} />
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-on-ink">
                {t('common.skip_to_content')}
            </a>
            <Toast />

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
                <span className="px-2">
                    <Brand />
                </span>
                <nav aria-label={t('nav.main')} className="mt-10 flex-1">
                    <ul className="grid gap-0.5">
                        {PORTAL_NAV.map((item) => {
                            const active = isActive(url, item);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`relative flex min-h-12 items-center gap-3.5 px-3 text-base transition-colors ${active ? 'bg-surface-2 font-bold text-ink' : 'font-medium text-ink-3 hover:text-ink'}`}
                                    >
                                        {active && <span className="absolute inset-y-0 left-0 w-[3px] bg-accent" aria-hidden="true" />}
                                        <item.icon className={`text-[22px] ${active ? 'text-accent' : ''}`} weight={active ? 'fill' : undefined} aria-hidden="true" />
                                        {t(item.key)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                <div className="grid gap-3 border-t border-line px-2 pt-4">
                    <LanguageSwitch className="justify-self-start" />
                    <Link href="/logout" method="post" as="button" className="flex min-h-11 items-center gap-3 text-sm text-ink-3 hover:text-ink">
                        <SignOutIcon aria-hidden="true" />
                        {t('auth.logout')}
                    </Link>
                </div>
            </aside>

            <div className="lg:pl-[248px]">
                {/* Top bar: brand and language on phones; profile shortcut everywhere. */}
                <header className="sticky top-0 z-20 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
                    <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-2 px-5 lg:px-10">
                        <span className="lg:hidden">
                            <Brand />
                        </span>
                        <span className="flex-1" />
                        <span className="lg:hidden">
                            <LanguageSwitch />
                        </span>
                        <Link href="/portal/profile" className="grid size-11 place-items-center" aria-label={t('nav.profile')}>
                            <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-medium text-on-ink" aria-hidden="true">
                                {initials(user)}
                            </span>
                        </Link>
                    </div>
                </header>

                <main id="main" className="mx-auto max-w-[1120px] px-5 pt-5 pb-32 lg:px-10 lg:pb-14">
                    {back}
                    <div className="pb-5">
                        {user?.first_name && !back && <p className="text-sm text-ink-3">{t('portal.welcome', { name: user.first_name })}</p>}
                        <h1 className="mt-0.5 type-h1 text-balance">{title}</h1>
                        <DemoBadge className="mt-4 inline-flex" />
                    </div>
                    {children}
                    <Credit className="mt-14" />
                </main>
            </div>

            {/* Phone tab bar: the active tab sits in a pocket of the bar. */}
            <TabBar items={PORTAL_NAV} isActive={(item) => isActive(url, item)} label={t('nav.main')} t={t} />
        </div>
    );
}
