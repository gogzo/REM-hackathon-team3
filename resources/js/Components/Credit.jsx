import { usePage } from '@inertiajs/react';
import useT from '@/hooks/useT';

export default function Credit({ className = '' }) {
    const { t } = useT();
    const { demo } = usePage().props;
    return (
        <footer className={`flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line pt-4 text-sm text-ink-3 ${className}`}>
            <p>
                {t('footer.no_money')}
                {demo && ` ${t('footer.demo')}`}
            </p>
            <p>Built with Brainster Next</p>
        </footer>
    );
}
