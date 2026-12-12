import { useLayoutEffect, useRef, useState } from 'react';
import { layoutPlan } from '@/lib/floorplan';

/**
 * The allocation drawn as a floor plan: each category is a room sized by its percent.
 * Under 100% leaves an empty lot; over 100% draws the excess past the 100% boundary.
 * `draft` = not sent yet, drawn with dashed walls (line grammar).
 *
 * rooms: [{ id, label, percent, amount, pattern }]  (amount is already formatted)
 */
export default function FloorPlan({ rooms, draft = false, mini = false, highlight = null, labels = {}, ariaLabel, className = '' }) {
    const ref = useRef(null);
    const [size, setSize] = useState({ w: 0, h: 0 });

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const visible = rooms.filter((r) => r.percent > 0);
    const total = visible.reduce((s, r) => s + r.percent, 0);
    const roomsW = total >= 100 ? size.w : (size.w * total) / 100;
    const rects = size.w ? layoutPlan(visible.map((r) => ({ ...r, v: r.percent })), 0, 0, roomsW, size.h) : [];
    const freeW = size.w - roomsW;
    const boundary = total > 100 ? (size.w * 100) / total : null;

    return (
        <div
            ref={ref}
            className={`fp ${mini ? 'fp--mini' : ''} ${draft ? 'is-draft' : ''} ${className}`}
            role={mini ? undefined : 'img'}
            aria-hidden={mini || undefined}
            aria-label={mini ? undefined : ariaLabel}
        >
            {rects.map((r) => {
                const sizeClass = r.w < 34 || r.h < 26 ? 'xs s' : r.w < 96 || r.h < 72 ? 's' : '';
                return (
                    <div
                        key={r.id}
                        className={`fp__room ${r.pattern} ${sizeClass} ${highlight === r.id ? 'hl' : ''}`}
                        style={{ left: r.x, top: r.y, width: r.w, height: r.h }}
                    >
                        {!mini && (
                            <div className="fp__lbl">
                                <span className="n">{r.label}</span>
                                <span className="p">{r.percent}%</span>
                                <span className="e">{r.amount}</span>
                            </div>
                        )}
                    </div>
                );
            })}
            {total > 0 && total < 100 && (
                <div className="fp__free" style={{ left: roomsW }}>
                    <span>
                        {freeW >= 76 && labels.free && (
                            <>
                                {labels.free}
                                <br />
                            </>
                        )}
                        {100 - total}%
                    </span>
                </div>
            )}
            {boundary !== null && (
                <div className="fp__over" style={{ left: boundary }}>
                    <span>{size.w - boundary < 90 ? `+${total - 100}%` : `${labels.over ?? '+'} ${total - 100}%`}</span>
                </div>
            )}
            {total === 0 && !mini && <div className="fp__empty">{labels.empty}</div>}
        </div>
    );
}
