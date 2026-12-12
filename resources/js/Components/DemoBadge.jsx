import { InfoIcon } from '@phosphor-icons/react';
import { usePage } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** Shown whenever PORTAL_DEMO is on. Hatched, because hatching means "simulated". */
export default function DemoBadge({ className = '' }) {
    const { demo } = usePage().props;
    const { t } = useT();
    if (!demo) return null;

    return (
        <p className={`hatch-sim flex items-center gap-2 border border-line-2 px-2.5 py-1.5 text-[13px] text-ink-2 ${className}`}>
            <InfoIcon className="shrink-0" aria-hidden="true" />
            <span>{t('demo.badge')}</span>
        </p>
    );
}
