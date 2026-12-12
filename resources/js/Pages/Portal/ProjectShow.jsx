import { ArrowLeftIcon, ArrowRightIcon, LockSimpleIcon, MapPinIcon } from '@phosphor-icons/react';
import { Link } from '@inertiajs/react';
import Disclaimer from '@/Components/Disclaimer';
import Elevation from '@/Components/Elevation';
import FigureTag from '@/Components/FigureTag';
import ProgressBar from '@/Components/ProgressBar';
import ProjectImage from '@/Components/ProjectImage';
import ProjectStatusPill from '@/Components/ProjectStatusPill';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDate, formatDayMonth, formatEur, formatPct } from '@/lib/format';
import { colorFor, patternFor } from '@/lib/patterns';

function Row({ label, tag, children, className = '' }) {
    return (
        <div className="flex items-baseline gap-3 border-t border-line py-3 first:border-t-0">
            <dt className="flex flex-1 flex-wrap items-center gap-2 text-base text-ink-2">
                {label} {tag && <FigureTag type={tag} />}
            </dt>
            <dd className={`text-lg font-medium tabular-nums ${className}`}>{children}</dd>
        </div>
    );
}

export default function ProjectShow({ project, mine }) {
    const { t, locale, pick } = useT();
    const completed = project.status === 'completed';
    const back = (
        <Link href={`/portal/projects${completed ? '?status=completed' : ''}`} className="mb-2 inline-flex min-h-11 items-center gap-2 text-base text-ink-2 hover:text-ink">
            <ArrowLeftIcon aria-hidden="true" /> {t('projects.back')}
        </Link>
    );

    return (
        <PortalLayout title={project.name} back={back}>
            <p className="-mt-2 mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-2">
                <ProjectStatusPill status={project.status} />
                <span className="inline-flex items-center gap-2">
                    <span className={`swatch ${patternFor(project.category)}`} aria-hidden="true" />
                    {pick(project.category, 'name')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon aria-hidden="true" /> {pick(project, 'location')}
                </span>
            </p>

            {mine && (
                <div className={`mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-l-4 border-(--c) bg-surface-2 px-4 py-3 ${colorFor(project.category)}`}>
                    <p className="text-base text-ink-2">
                        {t('projects.mine')} <b className="figure text-xl text-ink">{formatEur(mine.amount, locale)}</b>
                    </p>
                    {mine.locked && (
                        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                            <LockSimpleIcon className="text-accent" aria-hidden="true" /> {t('projects.mine_locked')}
                        </p>
                    )}
                    {!completed && (
                        <Link href="/portal/plan?step=projects" className="link ml-auto">
                            {t('dashboard.projects_edit')} <ArrowRightIcon aria-hidden="true" />
                        </Link>
                    )}
                </div>
            )}

            <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
                <div className="grid gap-6">
                    <ProjectImage project={project} className="aspect-[16/10] border border-line" eager />
                    <figure className="border border-line bg-surface">
                        <Elevation project={project} label={`${t('projects.drawing')}: ${project.progress}%`} className="aspect-[16/10] [&>svg]:size-full" />
                        <figcaption className="flex justify-between gap-3 border-t border-line px-3 py-2 text-[13px] text-ink-3">
                            <span>{t('projects.drawing')}</span>
                            <span className="mono">{project.progress}%</span>
                        </figcaption>
                    </figure>
                    {pick(project, 'description') && <p className="max-w-[62ch] text-base leading-relaxed text-ink">{pick(project, 'description')}</p>}
                </div>

                <div className="grid gap-12">
                    <section aria-labelledby="figures-h">
                        <h2 id="figures-h" className="mb-2 type-h3">
                            {t('projects.figures')}
                        </h2>
                        <dl>
                            <Row label={t('projects.invested')}>{formatEur(project.invested, locale)}</Row>
                            <Row label={t('projects.target_value')} tag="target">
                                <span className="k-target">{formatEur(project.target_value, locale)}</span>
                            </Row>
                            <Row label={t('projects.target_return')} tag="target">
                                <span className="k-target">{formatPct(project.target_return)}</span>
                            </Row>
                            {completed && (
                                <>
                                    <Row label={t('projects.realized_value')} tag="actual">
                                        <span className="k-actual">{formatEur(project.realized_value, locale)}</span>
                                    </Row>
                                    <Row label={t('projects.actual_return')} tag="actual" className={project.actual_return > 0 ? 'text-pos' : ''}>
                                        <span className="k-actual">{formatPct(project.actual_return)}</span>
                                    </Row>
                                    <Row label={t('projects.completed_at')}>{formatDate(project.completed_at, locale)}</Row>
                                </>
                            )}
                        </dl>
                        {!completed && (
                            <div className="mt-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-ink-2">{t('projects.progress')}</span>
                                    <span className="tabular-nums">{project.progress}%</span>
                                </div>
                                <ProgressBar value={project.progress} label={t('projects.progress')} className="mt-1.5" />
                            </div>
                        )}
                        <Disclaimer className="mt-4" />
                    </section>

                    <section aria-labelledby="timeline-h">
                        <h2 id="timeline-h" className="mb-2 type-h3">
                            {t('projects.timeline')}
                        </h2>
                        {project.updates.length === 0 ? (
                            <p className="text-sm text-ink-2">{t('projects.no_updates')}</p>
                        ) : (
                            <ol>
                                {project.updates.map((u) => (
                                    <li key={u.id} className="grid grid-cols-[60px_1fr] gap-3 border-t border-line py-3 last:border-b">
                                        <time dateTime={u.published_at} className="mono pt-0.5 text-xs text-ink-3 uppercase">
                                            {formatDayMonth(u.published_at, locale)}
                                        </time>
                                        <div>
                                            <p className="text-base font-medium text-ink">{pick(u, 'title')}</p>
                                            {pick(u, 'body') && <p className="mt-0.5 text-base text-ink-2">{pick(u, 'body')}</p>}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </div>
            </div>
        </PortalLayout>
    );
}
