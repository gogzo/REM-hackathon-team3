import useT from '@/hooks/useT';

export default function Disclaimer({ className = '' }) {
    const { t } = useT();
    return <p className={`text-sm leading-snug text-ink-3 ${className}`}>{t('figure.disclaimer')}</p>;
}
