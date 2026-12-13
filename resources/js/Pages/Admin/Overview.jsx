import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react';
import StatTile from '@/Components/StatTile';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Overview({ counts }) {
    const { t } = useT();

    return (
        <AdminLayout title={t('admin.nav.overview')}>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatTile label={t('admin.overview.investors')} value={counts.investors} />
                <StatTile label={t('admin.overview.active_projects')} value={counts.active_projects} />
                <StatTile label={t('admin.overview.completed_projects')} value={counts.completed_projects} />
                <StatTile label={t('admin.overview.awaiting_review')} value={counts.plans_awaiting_review} />
            </div>
            {counts.plans_awaiting_review > 0 && (
                <Link prefetch href="/admin/plans?status=submitted" className="btn-primary mt-6">
                    {t('admin.overview.review_plans')} <ArrowRightIcon aria-hidden="true" />
                </Link>
            )}
        </AdminLayout>
    );
}
