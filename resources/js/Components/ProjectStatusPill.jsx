import useT from '@/hooks/useT';

export default function ProjectStatusPill({ status, className = '' }) {
    const { t } = useT();
    const tone = status === 'completed' ? 'bg-emerald-700 text-white' : 'bg-navy-900 text-ivory-50';
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${tone} ${className}`}>
            <span className="sr-only">{t('projects.status')}: </span>
            {t(`projects.status.${status}`)}
        </span>
    );
}
