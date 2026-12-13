import { MapPinIcon } from '@phosphor-icons/react';
import { Link } from '@inertiajs/react';
import ProgressBar from '@/Components/ProgressBar';
import ProjectImage from '@/Components/ProjectImage';
import useT from '@/hooks/useT';
import { formatDate, formatEur, formatPct } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

/** The whole card is the link (the title link stretches over it), so a tap anywhere opens the project. */
export default function ProjectCard({ project }) {
    const { t, locale, pick } = useT();
    const completed = project.status === 'completed';
    const ret = completed ? project.actual_return : project.target_return;

    return (
        <article className="group relative flex flex-col">
            <ProjectImage project={project} className="aspect-[16/10] border border-line" credit={false} sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw" />
            <p className="mt-2 flex items-center gap-2 text-sm text-ink-2">
                <span className={`swatch ${patternFor(project.category)}`} aria-hidden="true" />
                {pick(project.category, 'short')}
                <span className={`tag ml-auto ${completed ? 'tag--actual' : 'tag--target'}`}>{t(`projects.status.${project.status}`)}</span>
            </p>
            <h2 className="mt-1.5 text-xl leading-snug font-bold tracking-[-0.01em] text-ink">
                <Link prefetch href={`/portal/projects/${project.id}`} className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-line-2 group-hover:underline-offset-4 focus-visible:underline">
                    {project.name}
                </Link>
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-3">
                <MapPinIcon aria-hidden="true" />
                {pick(project, 'location')}
            </p>

            <dl className="mt-3 grid grid-cols-3 gap-3">
                <div>
                    <dt className="min-h-[2.6em] text-sm leading-tight text-ink-3">{t('projects.invested')}</dt>
                    <dd className="mt-1 text-base font-medium tabular-nums">{formatEur(project.invested, locale)}</dd>
                </div>
                <div>
                    <dt className="min-h-[2.6em] text-sm leading-tight text-ink-3">{completed ? t('projects.realized_value') : t('projects.target_value')}</dt>
                    <dd className="mt-1 text-base font-medium tabular-nums">{formatEur(completed ? project.realized_value : project.target_value, locale)}</dd>
                </div>
                <div>
                    <dt className="min-h-[2.6em] text-sm leading-tight text-ink-3">{completed ? t('projects.actual_return') : t('projects.target_return')}</dt>
                    <dd className={`mt-1 text-base font-medium tabular-nums ${completed && ret > 0 ? 'text-pos' : 'text-ink'}`}>
                        <span className={completed ? 'k-actual' : 'k-target'}>{formatPct(ret)}</span>
                        <span className="sr-only"> ({t(completed ? 'figure.actual' : 'figure.target')})</span>
                    </dd>
                </div>
            </dl>

            {completed ? (
                <p className="mt-3 text-sm text-ink-2">
                    {t('projects.completed_at')} {formatDate(project.completed_at, locale)}
                </p>
            ) : (
                <div className="mt-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-ink-2">{t('projects.progress')}</span>
                        <span className="tabular-nums">{project.progress}%</span>
                    </div>
                    <ProgressBar value={project.progress} label={t('projects.progress')} className="mt-1.5" />
                </div>
            )}
        </article>
    );
}
