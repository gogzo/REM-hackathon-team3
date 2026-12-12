import useT from '@/hooks/useT';

export default function Credit({ className = '' }) {
    const { t } = useT();
    return (
        <footer className={`text-center text-xs text-navy-600 ${className}`}>
            <p>{t('footer.no_money')}</p>
            <p className="mt-1">Built with Brainster Next</p>
        </footer>
    );
}
