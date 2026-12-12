import { Link } from '@inertiajs/react';
import { ArrowLeft, MapPin } from 'lucide-react';
import Card from '@/Components/Card';
import Disclaimer from '@/Components/Disclaimer';
import FigureTag from '@/Components/FigureTag';
import ProgressBar from '@/Components/ProgressBar';
import ProjectImage from '@/Components/ProjectImage';
import ProjectStatusPill from '@/Components/ProjectStatusPill';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDate, formatEur, formatPct } from '@/lib/format';

function Figure({ label, value, tag, positive }) {
    return (
        <div className="rounded-xl bg-ivory-50 p-4">
            <dt className="flex flex-wrap items-center gap-2 text-xs text-navy-600">
                {label} {tag && <FigureTag type={tag} />}
            </dt>
            <dd className={`figure mt-1 text-2xl ${positive ? 'text-emerald-700' : 'text-navy-900'}`}>{value}</dd>
        </div>
    );
}

export default function ProjectShow({ project }) {
    const { t, locale, pick } = useT();
    const completed = project.status === 'completed';

    return (
        <PortalLayout title={project.name}>
            <Link href={`/portal/projects${completed ? '?status=completed' : ''}`} className="inline-flex min-h-11 items-center gap-2 text-sm text-champagne-700 hover:underline">
                <ArrowLeft className="size-4" aria-hidden="true" /> {t('projects.back')}
            </Link>

            <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div className="space-y-5">
                    <div className="overflow-hidden rounded-2xl border border-ivory-200">
                        <ProjectImage project={project} className="aspect-[16/9]" eager />
                    </div>
                    <Card>
                        <div className="flex flex-wrap items-center gap-2">
                            <ProjectStatusPill status={project.status} />
                            <span className="rounded-full bg-ivory-100 px-2.5 py-1 text-xs text-navy-900">{pick(project.category, 'name')}</span>
                        </div>
                        <p className="mt-3 flex items-center gap-1.5 text-sm text-navy-600">
                            <MapPin className="size-4" aria-hidden="true" /> {pick(project, 'location')}
                        </p>
                        <p className="mt-4 leading-relaxed text-navy-900">{pick(project, 'description')}</p>
                    </Card>
                </div>

                <div className="space-y-5">
                    <Card title={t('projects.figures')}>
                        <dl className="grid grid-cols-2 gap-3">
                            <Figure label={t('projects.invested')} value={formatEur(project.invested, locale)} />
                            <Figure label={t('projects.target_value')} value={formatEur(project.target_value, locale)} tag="target" />
                            <Figure label={t('projects.target_return')} value={formatPct(project.target_return)} tag="target" />
                            {completed ? (
                                <>
                                    <Figure label={t('projects.actual_return')} value={formatPct(project.actual_return)} tag="actual" positive={project.actual_return > 0} />
                                    <Figure label={t('projects.realized_value')} value={formatEur(project.realized_value, locale)} tag="actual" />
                                    <Figure label={t('projects.completed_at')} value={formatDate(project.completed_at, locale)} />
                                </>
                            ) : (
                                <Figure label={t('projects.progress')} value={`${project.progress}%`} />
                            )}
                        </dl>
                        <ProgressBar value={project.progress} tone="champagne" label={t('projects.progress')} className="mt-4" />
                        <Disclaimer className="mt-4" />
                    </Card>

                    <Card title={t('projects.timeline')}>
                        {project.updates.length === 0 ? (
                            <p className="text-sm text-navy-600">{t('projects.no_updates')}</p>
                        ) : (
                            <ol className="relative space-y-5 border-l border-champagne-400/50 pl-5">
                                {project.updates.map((u) => (
                                    <li key={u.id} className="relative">
                                        <span className="absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-champagne-500" aria-hidden="true" />
                                        <time dateTime={u.published_at} className="text-xs text-navy-600">
                                            {formatDate(u.published_at, locale)}
                                        </time>
                                        <p className="font-medium text-navy-900">{pick(u, 'title')}</p>
                                        {pick(u, 'body') && <p className="mt-1 text-sm text-navy-600">{pick(u, 'body')}</p>}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Card>
                </div>
            </div>
        </PortalLayout>
    );
}
