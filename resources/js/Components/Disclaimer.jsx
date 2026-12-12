import useT from '@/hooks/useT';

export default function Disclaimer({ className = '' }) {
    const { t } = useT();
    return <p className={`text-xs text-navy-600 ${className}`}>{t('figure.disclaimer')}</p>;
}
