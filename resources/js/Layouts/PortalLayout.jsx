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
    const { url, props } = usePage();
    const { t } = useT();
    const user = props.auth?.user;

    return (
        <main id="main" className="page mx-auto max-w-[1120px] px-5 pt-5 pb-32 lg:px-10 lg:pb-14">
            <Head title={title} />
            {back}
            <div className="pb-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <DemoBadge compact />
                    {user?.first_name && url.split('?')[0] === '/portal' && <p className="text-base text-ink-2">{t('portal.welcome', { name: user.first_name })}</p>}
                </div>
                <h1 className="mt-2 type-h1 text-balance">{title}</h1>
            </div>
            {children}
            <Credit className="mt-14" />
        </main>
    );
}
