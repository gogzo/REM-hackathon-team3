import { memo, useLayoutEffect, useRef, useState } from 'react';
import { layoutPlan } from '@/lib/floorplan';

/**
 * The allocation drawn as a floor plan: each category is a room sized by its percent.
 * Under 100% leaves an empty lot; over 100% draws the excess past the 100% boundary.
 * `draft` = not sent yet, drawn with dashed walls (line grammar).
 * Step two divides a room into its projects (`parts`): dashed = planned, solid = money already in use;
 * what is not given to a project stays open floor.
 *
 * rooms: [{ id, label, percent, amount, pattern, budget?, parts?: [{ id, v, locked }] }]  (amount is already formatted)
 */
function partsOf(room, w, h) {
    const parts = (room.parts ?? []).filter((p) => p.v > 0);
    if (!parts.length || w < 12 || h < 12) return [];
    const used = parts.reduce((s, p) => s + p.v, 0);
    const rest = Math.max(0, (room.budget ?? used) - used);
    const items = [...parts, ...(rest > 0 ? [{ id: 'rest', v: rest }] : [])];
    return layoutPlan(items, 4, 4, w - 8, h - 8).filter((p) => p.id !== 'rest');
}

function FloorPlan({ rooms, draft = false, mini = false, highlight = null, highlightPart = null, labels = {}, ariaLabel, className = '' }) {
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
                        {!mini &&
                            partsOf(r, r.w, r.h).map((p) => (
                                <span
                                    key={p.id}
                                    className={`fp__part ${p.locked ? 'is-locked' : ''} ${highlightPart === p.id ? 'hl' : ''}`}
                                    style={{ left: p.x, top: p.y, width: p.w, height: p.h }}
                                    aria-hidden="true"
                                />
                            ))}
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

// Redrawn only when its rooms or labels change, not on every keystroke elsewhere on the page.
export default memo(FloorPlan);
