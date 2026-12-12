import PortalLayout from '@/Layouts/PortalLayout';
import useT from '@/hooks/useT';

export default function Dashboard() {
    const { t } = useT();
    return (
        <PortalLayout title={t('dashboard.title')}>
            <p className="text-navy-600">{t('dashboard.title')}</p>
        </PortalLayout>
    );
}
