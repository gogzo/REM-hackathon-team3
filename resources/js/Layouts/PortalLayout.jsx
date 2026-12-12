import { Head, usePage } from '@inertiajs/react';
import { useLayoutEffect, useRef } from 'react';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import useT from '@/hooks/useT';
import { navIndex } from '@/Layouts/PortalShell';

export { PORTAL_NAV } from '@/Layouts/PortalShell';

// The tab of the previous page, so the next page can slide in from the side the navigation went.
let lastTab = null;

/**
 * One portal page: title and content. The frame around it (sidebar, top bar, tab bar) is PortalShell,
 * which stays mounted between pages. `back` = optional link rendered above the title (detail pages).
 */
export default function PortalLayout({ title, back, children }) {
    const { url, props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;
    const mainRef = useRef(null);

    useLayoutEffect(() => {
        const tab = navIndex(url);
        const from = lastTab;
        lastTab = tab;
        const el = mainRef.current;
        if (!el || from === null || from === tab || tab < 0 || from < 0) return;
        el.dataset.enter = tab > from ? 'right' : 'left';
        const done = () => delete el.dataset.enter;
        el.addEventListener('animationend', done, { once: true });
        return () => el.removeEventListener('animationend', done);
        // Only when the page mounts: in-page visits (filters, saving) keep the same page.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <main ref={mainRef} id="main" className="page mx-auto max-w-[1120px] px-5 pt-5 pb-32 lg:px-10 lg:pb-14">
            <Head title={title} />
            {back}
            <div className="pb-5">
                {user?.first_name && !back && <p className="text-sm text-ink-3">{t('portal.welcome', { name: user.first_name })}</p>}
                <h1 className="mt-0.5 type-h1 text-balance">{title}</h1>
                <DemoBadge className="mt-4 inline-flex" />
            </div>
            {children}
            <Credit className="mt-14" />
        </main>
    );
}
