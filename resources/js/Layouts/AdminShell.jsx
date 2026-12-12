import { BuildingsIcon, CaretDownIcon, ClipboardTextIcon, GaugeIcon, ScrollIcon, ShapesIcon, SignOutIcon, UsersIcon } from '@phosphor-icons/react';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Brand, { Mark } from '@/Components/Brand';
import LanguageSwitch from '@/Components/LanguageSwitch';
import Toast from '@/Components/Toast';
import useNavTransition from '@/hooks/useNavTransition';
import useT from '@/hooks/useT';

/** The admin's pages, in groups (the same on desktop and phone). */
export const ADMIN_NAV = [
    { href: '/admin', key: 'admin.nav.overview', icon: GaugeIcon, exact: true, group: null },
    { href: '/admin/plans', key: 'admin.nav.plans', icon: ClipboardTextIcon, group: 'investments', badge: 'plans_awaiting' },
    { href: '/admin/investors', key: 'admin.nav.investors', icon: UsersIcon, group: 'investments' },
    { href: '/admin/projects', key: 'admin.nav.projects', icon: BuildingsIcon, group: 'portfolio' },
    { href: '/admin/categories', key: 'admin.nav.categories', icon: ShapesIcon, group: 'portfolio' },
    { href: '/admin/audit-log', key: 'admin.nav.audit', icon: ScrollIcon, group: 'security' },
];
const GROUPS = [null, 'investments', 'portfolio', 'security'];

const pathOf = (url) => (typeof url === 'string' ? url : (url?.pathname ?? '')).split('?')[0].split('#')[0];
export const adminIndex = (url) => {
    const path = pathOf(url);
    return ADMIN_NAV.findIndex((item) => (item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`)));
};

const initials = (user) => (user?.name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'R';

function Account({ user }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-on-ink" aria-hidden="true">
                {initials(user)}
            </span>
            <span className="min-w-0">
                <span className="block truncate font-bold">{user?.name}</span>
                <span className="block truncate text-sm text-ink-3">{user?.email}</span>
            </span>
        </div>
    );
}

function Badge({ count, t }) {
    if (!count) return null;
    return (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-cta px-1.5 text-sm font-bold text-on-cta tabular-nums">
            {count}
            <span className="sr-only"> {t('admin.nav.awaiting', { n: count })}</span>
        </span>
    );
}

/** The grouped list of pages. `marker` = the desktop's sliding marker; on the phone the active row is drawn directly. */
function NavList({ shown, current, badges, t, onNavigate, focusable = true, marker = false }) {
    return GROUPS.map((group) => (
        <div key={group ?? 'top'} className={group ? 'mt-6' : ''}>
            {group && <p className="mb-1 px-3 text-sm font-semibold text-ink-3">{t(`admin.nav.group.${group}`)}</p>}
            <ul className="grid gap-0.5">
                {ADMIN_NAV.map((item, i) => {
                    if (item.group !== group) return null;
                    const active = i === shown;
                    return (
                        <li key={item.href} data-nav={i} className="relative">
                            <Link
                                href={item.href}
                                prefetch="mount"
                                cacheFor="1m"
                                onClick={onNavigate}
                                tabIndex={focusable ? undefined : -1}
                                aria-current={i === current ? 'page' : undefined}
                                className={`flex min-h-12 items-center gap-3.5 px-3 text-base transition-colors duration-200 ${active ? 'font-bold text-ink' : 'font-medium text-ink-2 hover:text-ink'} ${
                                    active && !marker ? 'border-l-[3px] border-accent bg-surface-2 pl-[9px]' : ''
                                }`}
                            >
                                <item.icon className={`text-[22px] transition-colors duration-200 ${active ? 'text-accent' : ''}`} weight={active ? 'fill' : undefined} aria-hidden="true" />
                                <span className="flex-1">{t(item.key)}</span>
                                <Badge count={item.badge ? badges[item.badge] : 0} t={t} />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    ));
}

/**
 * The admin's frame. Desktop: a sidebar whose marker slides between the pages. Phone: a top bar whose
 * button names the current page and opens the same grouped menu. It is the persistent layout of every
 * Admin page (see app.jsx), so pages swap without a reload. Always the light theme (an internal tool).
 */
export default function AdminShell({ children }) {
    const { url, props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;
    const badges = props.adminNav ?? {};
    const current = adminIndex(url);
    const pending = useNavTransition(adminIndex, ADMIN_NAV.map((item) => item.href));
    const shown = pending ?? current;
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const buttonRef = useRef(null);

    // Desktop: one marker that slides between the sidebar items (across the groups).
    const navRef = useRef(null);
    const [marker, setMarker] = useState(null);
    useLayoutEffect(() => {
        const li = navRef.current?.querySelector(`[data-nav="${shown}"]`);
        if (!li) return setMarker(null);
        const top = li.getBoundingClientRect().top - navRef.current.getBoundingClientRect().top + navRef.current.scrollTop;
        setMarker({ top, height: li.offsetHeight });
    }, [shown]);

    // Phone menu: closes on navigation, Escape or a tap outside; focus goes in and comes back.
    useEffect(() => setMenuOpen(false), [url]);
    useEffect(() => {
        if (!menuOpen) return undefined;
        menuRef.current?.querySelector('a[aria-current], a')?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    const page = ADMIN_NAV[shown];
    const awaiting = badges.plans_awaiting ?? 0;

    return (
        <div data-theme="light" className="min-h-dvh bg-bg text-ink">
            <Toast />

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
                <div className="px-2">
                    <Brand />
                    <p className="mt-2 text-sm font-semibold text-ink-3">{t('admin.area')}</p>
                </div>
                <nav ref={navRef} aria-label={t('nav.main')} className="relative mt-8 flex-1 overflow-y-auto">
                    {marker && <span className="nav-marker" style={{ transform: `translateY(${marker.top}px)`, height: marker.height }} aria-hidden="true" />}
                    <NavList shown={shown} current={current} badges={badges} t={t} marker />
                </nav>
                <div className="grid gap-4 border-t border-line px-2 pt-5">
                    <Account user={user} />
                    <div className="flex items-center justify-between gap-2">
                        <LanguageSwitch />
                        <Link href="/logout" method="post" as="button" className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-ink-2 hover:text-ink">
                            <SignOutIcon aria-hidden="true" />
                            {t('auth.logout')}
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Phone: top bar with the current page as the menu button. */}
            <header className="sticky top-0 z-40 border-b border-line bg-surface pt-[env(safe-area-inset-top)] lg:hidden">
                <div className="flex h-14 items-center gap-3 px-4">
                    <Link href="/admin" aria-label={`REM INVEST · ${t('admin.area')}`} className="grid size-11 shrink-0 place-items-center text-ink">
                        <Mark className="size-6" />
                    </Link>
                    <button
                        ref={buttonRef}
                        type="button"
                        onClick={() => setMenuOpen((o) => !o)}
                        aria-expanded={menuOpen}
                        aria-controls="admin-menu"
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                        {page && <page.icon className="shrink-0 text-[22px] text-accent" weight="fill" aria-hidden="true" />}
                        <span className="truncate text-lg font-bold">{page ? t(page.key) : t('admin.area')}</span>
                        <CaretDownIcon className={`shrink-0 text-lg text-ink-2 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        {/* Plans waiting for review, visible from any page. */}
                        {awaiting > 0 && !menuOpen && (
                            <span className="ml-auto">
                                <Badge count={awaiting} t={t} />
                            </span>
                        )}
                        <span className="sr-only">{t('admin.nav.menu')}</span>
                    </button>
                </div>

                {/* The menu drops down under the bar: the same groups as the desktop sidebar. */}
                <div
                    id="admin-menu"
                    ref={menuRef}
                    aria-hidden={!menuOpen}
                    className={`absolute inset-x-0 top-full grid border-b-2 border-ink bg-surface transition-[grid-template-rows,visibility] duration-300 ease-out ${menuOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
                >
                    <div className="min-h-0 overflow-hidden">
                        <nav aria-label={t('nav.main')} className="max-h-[calc(100dvh-8rem)] overflow-y-auto px-3 pt-4 pb-5">
                            <NavList shown={shown} current={current} badges={badges} t={t} focusable={menuOpen} onNavigate={() => setMenuOpen(false)} />
                            <div className="mt-6 grid gap-4 border-t border-line px-3 pt-5">
                                <Account user={user} />
                                <div className="flex items-center justify-between gap-2">
                                    <LanguageSwitch />
                                    <Link href="/logout" method="post" as="button" tabIndex={menuOpen ? undefined : -1} className="btn-secondary min-h-11 px-4 text-sm">
                                        <SignOutIcon aria-hidden="true" /> {t('auth.logout')}
                                    </Link>
                                </div>
                            </div>
                        </nav>
                    </div>
                </div>
            </header>
            {/* Behind the open menu: dims the page, a tap closes the menu. */}
            <div
                className={`fixed inset-0 z-30 bg-(--scrim) transition-opacity duration-300 lg:hidden ${menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
            />

            <div className="lg:ml-[264px]">{children}</div>
        </div>
    );
}
