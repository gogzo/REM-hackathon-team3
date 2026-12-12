/** Progress in the line grammar: solid to the value, dashed to the end. `tone="over"` for anything past the limit. */
export default function ProgressBar({ value, max = 100, tone, label, className = '' }) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={Math.round(value)}
            data-tone={tone === 'loss' ? 'over' : undefined}
            className={`line-progress ${className}`}
        >
            <span style={{ width: `${pct}%` }} />
        </div>
    );
}
