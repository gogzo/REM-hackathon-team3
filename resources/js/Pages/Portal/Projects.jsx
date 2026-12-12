import { router } from '@inertiajs/react';
import { Building, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import EmptyState from '@/Components/EmptyState';
import Pagination from '@/Components/Pagination';
import ProjectCard from '@/Components/ProjectCard';
import SegmentedTabs from '@/Components/SegmentedTabs';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';

const query = (params) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
    const qs = new URLSearchParams(clean).toString();
    return `/portal/projects${qs ? `?${qs}` : ''}`;
};

export default function Projects({ projects, categories, filters, counts }) {
    const { t, pick } = useT();
    const [q, setQ] = useState(filters.q);
    const first = useRef(true);

    // Search is filtered server-side; wait for a pause in typing before asking.
    useEffect(() => {
        if (first.current) return void (first.current = false);
        const timer = setTimeout(() => router.get(query({ ...filters, q }), {}, { preserveState: true, preserveScroll: true, replace: true }), 300);
        return () => clearTimeout(timer);
    }, [q]);

    const tabs = ['active', 'completed'].map((status) => ({
        href: query({ ...filters, status }),
        label: `${t(`projects.tab.${status}`)} (${counts[status]})`,
        active: filters.status === status,
    }));

    return (
        <PortalLayout title={t('projects.title')}>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <SegmentedTabs tabs={tabs} label={t('projects.tabs_label')} />
                <div className="grid gap-3 sm:grid-cols-2 lg:w-[480px]">
                    <div className="relative">
                        <label htmlFor="project-search" className="sr-only">
                            {t('projects.search')}
                        </label>
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy-600" aria-hidden="true" />
                        <input id="project-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('projects.search')} className="input pl-9" />
                    </div>
                    <div>
                        <label htmlFor="project-category" className="sr-only">
                            {t('projects.category')}
                        </label>
                        <select
                            id="project-category"
                            value={filters.category}
                            onChange={(e) => router.get(query({ ...filters, q, category: e.target.value }), {}, { preserveScroll: true })}
                            className="input"
                        >
                            <option value="">{t('projects.all_categories')}</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.slug}>
                                    {pick(c, 'short')}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {projects.data.length === 0 ? (
                <EmptyState icon={Building} title={t('projects.empty_title')} text={t('projects.empty_text')} className="mt-6" />
            ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.data.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>
            )}
            <Pagination meta={projects.meta} links={projects.links} />
        </PortalLayout>
    );
}
