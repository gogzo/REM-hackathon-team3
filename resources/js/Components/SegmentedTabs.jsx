import { Link } from '@inertiajs/react';

/** Link-based tabs (each tab is its own URL, so filters stay in the query string). */
export default function SegmentedTabs({ tabs, label }) {
    return (
        <nav aria-label={label} className="inline-flex rounded-full border border-ivory-200 bg-white p-1">
            {tabs.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    preserveScroll
                    aria-current={tab.active ? 'page' : undefined}
                    className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ${
                        tab.active ? 'bg-navy-900 text-ivory-50' : 'text-navy-800 hover:bg-ivory-100'
                    }`}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
