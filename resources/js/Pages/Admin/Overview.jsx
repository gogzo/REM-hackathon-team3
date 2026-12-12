import AdminLayout from '@/Layouts/AdminLayout';
import useT from '@/hooks/useT';

export default function Overview() {
    const { t } = useT();
    return <AdminLayout title={t('admin.nav.overview')} />;
}
