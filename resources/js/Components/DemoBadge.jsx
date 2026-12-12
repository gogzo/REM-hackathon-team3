import { usePage } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** Shown whenever PORTAL_DEMO is on: every figure in the portal is seeded demo data. */
export default function DemoBadge({ onLight = false, className = '' }) {
    const { demo } = usePage().props;
    const { t } = useT();
    if (!demo) return null;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase ${onLight ? 'border-champagne-500 text-champagne-700' : 'border-champagne-400/60 text-champagne-400'} ${className}`}
        >
            <span className={`size-1.5 rounded-full ${onLight ? 'bg-champagne-500' : 'bg-champagne-400'}`} aria-hidden="true" />
            {t('demo.badge')}
        </span>
    );
}
