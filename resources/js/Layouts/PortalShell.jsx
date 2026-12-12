import { BlueprintIcon, BuildingsIcon, ChartBarIcon, HouseLineIcon, SignOutIcon, UserCircleIcon } from '@phosphor-icons/react';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Brand from '@/Components/Brand';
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

const pathOf = (url) => (typeof url === 'string' ? url : (url?.pathname ?? '')).split('?')[0].split('#')[0];

/** Which tab a URL belongs to (-1 = none). */
export const navIndex = (url) => {
    const path = pathOf(url);
    return PORTAL_NAV.findIndex((item) => (item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`)));
};

// Tab pages are fetched ahead, so a tap swaps the page at once. Flushed after every change (see below).
export const TAB_CACHE = '1m';
const prefetchTabs = () => PORTAL_NAV.forEach((item) => router.prefetch(item.href, { method: 'get' }, { cacheFor: TAB_CACHE }));

const initials = (user) => (user?.name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'R';

/**
 * The portal's frame: sidebar, top bar and tab bar. It is the persistent layout of every Portal page
 * (see app.jsx), so it stays mounted while pages change: the tab pocket and the sidebar marker slide
 * from one item to the next, and they start moving on the tap, before the next page has arrived.
 */
export default function PortalShell({ children }) {
    const { url, props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;
    const current = navIndex(url);
    const [pending, setPending] = useState(null); // tab of a visit that is still loading
    const shown = pending ?? current;

    useEffect(() => {
        const offStart = router.on('start', (e) => {
            const { visit } = e.detail;
            const i = visit.method === 'get' ? navIndex(visit.url) : -1;
            setPending(i >= 0 && i !== navIndex(window.location.pathname) ? i : null);
        });
        const offFinish = router.on('finish', (e) => {
            setPending(null);
            // After anything that changes data (plan sent, profile, language), the prefetched tabs are out of date.
            const { visit } = e.detail;
            if (visit.method !== 'get' && visit.completed) {
                router.flushAll();
                setTimeout(prefetchTabs, 300);
            }
        });
        return () => {
            offStart();
            offFinish();
        };
    }, []);

    // Desktop: one marker that slides between the sidebar items.
    const listRef = useRef(null);
    const [marker, setMarker] = useState(null);
    useLayoutEffect(() => {
        const li = listRef.current?.querySelectorAll(':scope > li[data-nav]')[shown];
        setMarker(li ? { top: li.offsetTop, height: li.offsetHeight } : null);
    }, [shown]);

    return (
        <div className="min-h-dvh bg-bg text-ink">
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
                    <ul ref={listRef} className="relative grid gap-0.5">
                        {marker && (
                            <li aria-hidden="true" className="nav-marker" style={{ transform: `translateY(${marker.top}px)`, height: marker.height }} />
                        )}
                        {PORTAL_NAV.map((item, i) => {
                            const active = i === shown;
                            return (
                                <li key={item.href} data-nav className="relative">
                                    <Link
                                        href={item.href}
                                        prefetch="mount"
                                        cacheFor={TAB_CACHE}
                                        aria-current={i === current ? 'page' : undefined}
                                        className={`flex min-h-12 items-center gap-3.5 px-3 text-base transition-colors duration-200 ${active ? 'font-bold text-ink' : 'font-medium text-ink-3 hover:text-ink'}`}
                                    >
                                        <item.icon className={`text-[22px] transition-colors duration-200 ${active ? 'text-accent' : ''}`} weight={active ? 'fill' : undefined} aria-hidden="true" />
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

                {/* The page itself (PortalLayout renders <main>). It swaps in place, like an app; only the navigation moves. */}
                <div aria-busy={pending !== null || undefined}>{children}</div>
            </div>

            {/* Phone tab bar: the active tab sits in a pocket of the bar. */}
            <TabBar items={PORTAL_NAV} activeIndex={shown} currentIndex={current} label={t('nav.main')} t={t} />
        </div>
    );
}
