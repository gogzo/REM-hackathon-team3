import { InfoIcon } from '@phosphor-icons/react';
import { usePage } from '@inertiajs/react';
import useT from '@/hooks/useT';

/**
 * Shown whenever PORTAL_DEMO is on. `compact` = the chip in the portal's top bar (one place, every page);
 * the full sentence is its tooltip and screen-reader text.
 */
export default function DemoBadge({ compact = false, className = '' }) {
    const { demo } = usePage().props;
    const { t } = useT();
    if (!demo) return null;

    if (compact) {
        return (
            <span title={t('demo.badge')} className={`hatch-sim inline-flex h-7 items-center border border-line-2 px-2 text-[13px] font-bold tracking-[0.08em] text-ink-2 ${className}`}>
                {t('demo.chip')}
                <span className="sr-only">: {t('demo.badge')}</span>
            </span>
        );
    }

    return (
        <p className={`hatch-sim flex items-center gap-2 border border-line-2 px-2.5 py-1.5 text-sm text-ink-2 ${className}`}>
            <InfoIcon className="shrink-0" aria-hidden="true" />
            <span>{t('demo.badge')}</span>
        </p>
    );
}
