import useT from '@/hooks/useT';

const STYLES = {
    historical: 'border-navy-600/30 text-navy-600',
    target: 'border-champagne-500/60 text-champagne-700',
    simulated: 'border-dashed border-champagne-500/70 text-champagne-700',
    actual: 'border-emerald-600/40 text-emerald-700',
};

// On the navy hero cards: lighter tints that keep AA contrast.
const ON_DARK = {
    historical: 'border-ivory-100/40 text-ivory-100',
    target: 'border-champagne-400/70 text-champagne-400',
    simulated: 'border-dashed border-champagne-400/70 text-champagne-400',
    actual: 'border-emerald-300/50 text-emerald-300',
};

/** Mandatory label on every performance figure: Historical, Target, Simulated or Actual. */
export default function FigureTag({ type, onDark = false, className = '' }) {
    const { t } = useT();
    return (
        <span
            className={`inline-flex items-center rounded-full border px-1.5 py-px text-[10px] font-semibold tracking-wider uppercase ${(onDark ? ON_DARK : STYLES)[type]} ${className}`}
            title={t(`figure.${type}.hint`)}
        >
            {t(`figure.${type}`)}
        </span>
    );
}
