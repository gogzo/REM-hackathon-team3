import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import Card from '@/Components/Card';
import DeleteButton from '@/Components/DeleteButton';
import useT from '@/hooks/useT';
import { formatDate } from '@/lib/format';

/** The nested project updates on the admin project page. */
export default function ProjectUpdatesList({ project }) {
    const { t, locale } = useT();

    return (
        <Card
            title={t('admin.projects.updates')}
            action={
                <Link href={`/admin/projects/${project.id}/updates/create`} className="btn-secondary min-h-9 px-3 text-xs">
                    <Plus className="size-4" aria-hidden="true" /> {t('admin.updates.new')}
                </Link>
            }
        >
            {project.updates.length === 0 ? (
                <p className="text-sm text-navy-600">{t('projects.no_updates')}</p>
            ) : (
                <ul className="divide-y divide-ivory-200">
                    {project.updates.map((u) => (
                        <li key={u.id} className="flex items-start justify-between gap-3 py-3">
                            <div className="text-sm">
                                <time className="text-xs text-navy-600" dateTime={u.published_at}>{formatDate(u.published_at, locale)}</time>
                                <p className="font-medium">{u.title_mk}</p>
                                <p className="text-navy-600">{u.title_en}</p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                                <Link href={`/admin/projects/${project.id}/updates/${u.id}/edit`} className="btn-secondary min-h-9 px-3 text-xs">{t('common.edit')}</Link>
                                <DeleteButton url={`/admin/projects/${project.id}/updates/${u.id}`} name={u.title_mk} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
