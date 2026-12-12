/** Square mark drawn like a plan (a lot split into rooms) + the wordmark. A placeholder until REM supplies its logo. */
export function Mark({ className = 'size-[22px]' }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path d="M2 2h20v20H2z M2 12h11 M13 2v20 M13 16h9" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
    );
}

export default function Brand({ compact = false, markOnly = false }) {
    if (markOnly)
        return (
            <span title="REM INVEST" className="inline-flex text-ink">
                <Mark />
                <span className="sr-only">REM INVEST</span>
            </span>
        );

    return (
        <span className="inline-flex items-center gap-2.5 text-ink">
            <Mark />
            <span className="text-[13px] leading-none font-semibold tracking-[0.14em]">
                REM <span className="font-light text-ink-2">INVEST</span>
            </span>
            {!compact && <span className="sr-only">Private investor portal</span>}
        </span>
    );
}
