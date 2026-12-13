import { BuildingsIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import EmptyState from '@/Components/EmptyState';
import Pagination from '@/Components/Pagination';
import ProjectCard from '@/Components/ProjectCard';
import SegmentedTabs from '@/Components/SegmentedTabs';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { patternFor } from '@/lib/patterns';

const query = (params) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
    const qs = new URLSearchParams(clean).toString();
    return `/portal/projects${qs ? `?${qs}` : ''}`;
};

export default function Projects({ projects, categories, filters, counts }) {
    const { t, pick } = useT();
    const [q, setQ] = useState(filters.q ?? '');
    const first = useRef(true);

    // Search is filtered server-side; wait for a pause in typing before asking. The new results cross-fade in
    // (a view transition) instead of the cards jumping into their new places.
    useEffect(() => {
        if (first.current) return void (first.current = false);
        const timer = setTimeout(() => router.get(query({ ...filters, q }), {}, { preserveState: true, preserveScroll: true, replace: true, viewTransition: true }), 300);
        return () => clearTimeout(timer);
    }, [q]);

    const tabs = ['active', 'completed'].map((status) => ({
        href: query({ ...filters, status }),
        label: t(`projects.tab.${status}`),
        count: counts[status],
        active: filters.status === status,
    }));
    const chip = (active) =>
        `inline-flex min-h-11 flex-none items-center gap-2 border px-3.5 text-sm transition-colors ${active ? 'border-ink bg-ink text-on-ink' : 'border-line-2 text-ink-2 hover:bg-surface-2'}`;

    return (
        <PortalLayout title={t('projects.title')}>
            <div className="grid gap-3">
                <SegmentedTabs tabs={tabs} label={t('projects.tabs_label')} />
                <div className="relative lg:max-w-[420px]">
                    <label htmlFor="project-search" className="sr-only">
                        {t('projects.search')}
                    </label>
                    <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
                    <input id="project-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('projects.search')} className="input pl-11" />
                </div>
                <nav aria-label={t('projects.category')} className="-mx-5 flex scroll-px-5 gap-2 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
                    <Link prefetch href={query({ ...filters, q, category: '' })} preserveScroll viewTransition aria-current={!filters.category ? 'page' : undefined} className={chip(!filters.category)}>
                        {t('projects.all_categories')}
                    </Link>
                    {categories.map((c) => (
                        <Link prefetch
                            key={c.id}
                            href={query({ ...filters, q, category: c.slug })}
                            preserveScroll
                            viewTransition
                            aria-current={filters.category === c.slug ? 'page' : undefined}
                            className={chip(filters.category === c.slug)}
                        >
                            <span className={`swatch ${patternFor(c)} ${filters.category === c.slug ? 'border-on-ink' : ''}`} aria-hidden="true" />
                            {pick(c, 'short')}
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="vt-results">
                {projects.data.length === 0 ? (
                    <EmptyState icon={BuildingsIcon} title={t('projects.empty_title')} text={t('projects.empty_text')} className="mt-6" />
                ) : (
                    <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.data.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </div>
            <Pagination meta={projects.meta} links={projects.links} />
        </PortalLayout>
    );
}
