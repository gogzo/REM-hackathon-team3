import { Head } from '@inertiajs/react';
import Credit from '@/Components/Credit';
import DemoBadge from '@/Components/DemoBadge';

/**
 * One admin page: title, page actions and content. The frame around it (sidebar, tab bar) is AdminShell,
 * which stays mounted between pages.
 */
export default function AdminLayout({ title, actions, children }) {
    return (
        <main className="px-4 pt-6 pb-10 lg:px-10 lg:py-10">
            <Head title={title} />
            <div className="mx-auto max-w-[1120px]">
                <DemoBadge compact />
                <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-3">
                    <h1 className="type-h2 text-ink">{title}</h1>
                    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
                </div>
                {children}
                <Credit className="mt-12" />
            </div>
        </main>
    );
}
