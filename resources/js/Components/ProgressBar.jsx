/** Thin bar. `tone` = navy | emerald | loss | champagne. */
export default function ProgressBar({ value, max = 100, tone = 'navy', label, className = '' }) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    const colors = { navy: 'bg-navy-900', emerald: 'bg-emerald-600', loss: 'bg-loss-600', champagne: 'bg-champagne-500' };

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={Math.round(value)}
            className={`h-1.5 w-full overflow-hidden rounded-full bg-ivory-200 ${className}`}
        >
            <div className={`h-full rounded-full transition-[width] duration-300 ${colors[tone]}`} style={{ width: `${pct}%` }} />
        </div>
    );
}
