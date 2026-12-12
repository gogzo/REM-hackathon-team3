import { Building2 } from 'lucide-react';

export default function Brand({ compact = false, markOnly = false }) {
    const mark = (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-champagne-400/50 text-champagne-400">
            <Building2 className="size-4.5" aria-hidden="true" />
        </span>
    );
    // Phone header: just the mark, so the page title gets the room.
    if (markOnly) return <span title="REM INVEST">{mark}<span className="sr-only">REM INVEST</span></span>;

    return (
        <div className="flex items-center gap-3">
            {mark}
            <span className="leading-tight">
                <span className="block font-display text-lg font-semibold tracking-[0.12em] text-ivory-50">REM INVEST</span>
                {!compact && (
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-champagne-400">PRIVATE INVESTOR PORTAL</span>
                )}
            </span>
        </div>
    );
}
