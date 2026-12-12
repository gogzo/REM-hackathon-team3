import useT from '@/hooks/useT';

export default function Credit({ className = '' }) {
    const { t } = useT();
    return (
        <footer className={`border-t border-line pt-4 text-[13px] text-ink-3 ${className}`}>
            <p>{t('footer.no_money')}</p>
            <p className="mt-1">Built with Brainster Next</p>
        </footer>
    );
}
