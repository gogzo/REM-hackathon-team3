import { Link } from '@inertiajs/react';
import { ChevronRight, MapPin } from 'lucide-react';
import FigureTag from '@/Components/FigureTag';
import ProgressBar from '@/Components/ProgressBar';
import ProjectImage from '@/Components/ProjectImage';
import ProjectStatusPill from '@/Components/ProjectStatusPill';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';

export default function ProjectCard({ project }) {
    const { t, locale, pick } = useT();
    const completed = project.status === 'completed';

    return (
        // The whole card is the link (the title link stretches over it), so a tap anywhere opens the project.
        <article className="relative flex flex-col overflow-hidden rounded-2xl border border-ivory-200 bg-white transition-shadow focus-within:ring-2 focus-within:ring-champagne-500 hover:shadow-[0_8px_30px_rgba(11,20,36,0.08)]">
            <div className="relative">
                <ProjectImage project={project} className="aspect-[16/9] sm:aspect-[16/10]" />
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <ProjectStatusPill status={project.status} />
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-navy-900">{pick(project.category, 'short')}</span>
                </div>
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="flex items-center gap-2 text-sm">
                    <span className="text-navy-600">{completed ? t('projects.achieved') : t('projects.target')}</span>
                    <span className={`font-semibold tabular-nums ${completed ? 'text-emerald-700' : 'text-navy-900'}`}>
                        {formatPct(completed ? project.actual_return : project.target_return)}
                    </span>
                    <FigureTag type={completed ? 'actual' : 'target'} />
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-navy-900 sm:text-2xl">
                    <Link href={`/portal/projects/${project.id}`} className="outline-none after:absolute after:inset-0 after:content-['']">
                        {project.name}
                    </Link>
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-600">
                    <MapPin className="size-4" aria-hidden="true" />
                    {pick(project, 'location')}
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-ivory-200 pt-3 text-sm sm:mt-4 sm:pt-4">
                    <div>
                        <dt className="text-xs text-navy-600">{t('projects.invested')}</dt>
                        <dd className="mt-0.5 font-medium tabular-nums">{formatEur(project.invested, locale)}</dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-xs text-navy-600">
                            {completed ? t('projects.realized_value') : t('projects.target_value')}
                            <FigureTag type={completed ? 'actual' : 'target'} />
                        </dt>
                        <dd className="mt-0.5 font-medium tabular-nums">{formatEur(completed ? project.realized_value : project.target_value, locale)}</dd>
                    </div>
                </dl>

                <div className="mt-4">
                    <div className="flex justify-between text-xs text-navy-600">
                        <span>{t('projects.progress')}</span>
                        <span className="tabular-nums">{project.progress}%</span>
                    </div>
                    <ProgressBar value={project.progress} tone="champagne" label={t('projects.progress')} className="mt-1.5" />
                </div>

                <p className="mt-4 flex items-center justify-end gap-1 text-sm font-medium text-champagne-700" aria-hidden="true">
                    {t('projects.details')} <ChevronRight className="size-4" />
                </p>
            </div>
        </article>
    );
}
