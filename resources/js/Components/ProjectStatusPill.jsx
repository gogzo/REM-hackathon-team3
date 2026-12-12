import useT from '@/hooks/useT';

/** Active = dashed (still running), completed = solid. */
export default function ProjectStatusPill({ status, className = '' }) {
    const { t } = useT();
    return (
        <span className={`tag ${status === 'completed' ? 'tag--actual' : 'tag--target'} ${className}`}>
            <span className="sr-only">{t('projects.status')}: </span>
            {t(`projects.status.${status}`)}
        </span>
    );
}
