import { Link } from '@inertiajs/react';

/** Link-based tabs (each tab is its own URL, so filters stay in the query string). */
export default function SegmentedTabs({ tabs, label }) {
    return (
        <nav aria-label={label} className="grid w-full auto-cols-fr grid-flow-col border border-line-2 sm:inline-grid sm:w-auto">
            {tabs.map((tab, i) => (
                <Link prefetch
                    key={tab.href}
                    href={tab.href}
                    preserveScroll
                    aria-current={tab.active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 px-4 text-base transition-colors ${i > 0 ? 'border-l border-line-2' : ''} ${
                        tab.active ? 'bg-ink font-medium text-on-ink' : 'text-ink-2 hover:bg-surface-2'
                    }`}
                >
                    {tab.label}
                    {tab.count !== undefined && <span className="mono text-sm opacity-80">{tab.count}</span>}
                </Link>
            ))}
        </nav>
    );
}
