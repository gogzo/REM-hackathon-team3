import { Head, usePage } from '@inertiajs/react';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';
import useT from '@/hooks/useT';

export { PORTAL_NAV } from '@/Layouts/PortalShell';

/**
 * One portal page: title and content. The frame around it (sidebar, top bar, tab bar) is PortalShell,
 * which stays mounted between pages. `back` = optional link rendered above the title (detail pages).
 */
export default function PortalLayout({ title, back, children }) {
    const { props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;

    return (
        <main id="main" className="page mx-auto max-w-[1120px] px-5 pt-5 pb-32 lg:px-10 lg:pb-14">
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
