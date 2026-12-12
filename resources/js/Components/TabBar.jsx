import { Link } from '@inertiajs/react';
import { useLayoutEffect, useRef, useState } from 'react';

const BAR = 64; // bar height without the safe area
const DEPTH = 58; // how far the pocket reaches down
const FILLET = 10; // the soft turn where the top line bends into the pocket
const BOTTOM = 18; // the pocket's rounded bottom

// The pocket slides from the tab you came from; the layout remounts on every visit, so remember it here.
let lastCenter = null;

/** The bar's top edge: straight, then down around the active tab and back up. */
function edge(width, cx, pocket) {
    const l = cx - pocket / 2;
    const r = cx + pocket / 2;
    return [
        `M0 0.75 H${l - FILLET}`,
        `A${FILLET} ${FILLET} 0 0 1 ${l} ${FILLET}`,
        `V${DEPTH - BOTTOM}`,
        `A${BOTTOM} ${BOTTOM} 0 0 0 ${l + BOTTOM} ${DEPTH}`,
        `H${r - BOTTOM}`,
        `A${BOTTOM} ${BOTTOM} 0 0 0 ${r} ${DEPTH - BOTTOM}`,
        `V${FILLET}`,
        `A${FILLET} ${FILLET} 0 0 1 ${r + FILLET} 0.75`,
        `H${width}`,
    ].join(' ');
}

const ease = (t) => 1 - (1 - t) ** 3;

/**
 * Phone navigation. The active tab sits in a pocket cut into the bar, so it reads as part of the page
 * above it (the line grammar: one continuous drawn line). The bar lives in the persistent PortalShell:
 * `activeIndex` moves on the tap (the pocket slides at once), `currentIndex` is the page actually shown.
 */
export default function TabBar({ items, activeIndex, currentIndex = activeIndex, label, t }) {
    const navRef = useRef(null);
    const listRef = useRef(null);
    const [geo, setGeo] = useState(null); // { width, cx, pocket }

    useLayoutEffect(() => {
        const nav = navRef.current;
        const list = listRef.current;
        if (!nav || !list) return undefined;
        let frame = 0;

        const target = () => {
            const li = list.children[activeIndex];
            if (!li) return null;
            const n = nav.getBoundingClientRect();
            const b = li.getBoundingClientRect();
            return { width: n.width, cx: b.left - n.left + b.width / 2, pocket: Math.min(b.width - 8, 84) };
        };

        const place = (animate) => {
            const to = target();
            if (!to) return setGeo(null);
            const from = lastCenter;
            lastCenter = to.cx;
            const still = !animate || from === null || Math.abs(from - to.cx) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (still) return setGeo(to);
            const start = performance.now();
            const step = (now) => {
                const k = ease(Math.min(1, (now - start) / 380));
                setGeo({ ...to, cx: from + (to.cx - from) * k });
                if (k < 1) frame = requestAnimationFrame(step);
            };
            frame = requestAnimationFrame(step);
        };

        place(true);
        const ro = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            place(false);
        });
        ro.observe(nav);
        return () => {
            cancelAnimationFrame(frame);
            ro.disconnect();
        };
    }, [activeIndex]);

    const line = geo ? edge(geo.width, geo.cx, geo.pocket) : null;

    return (
        <nav ref={navRef} aria-label={label} className="tabbar fixed inset-x-0 bottom-0 z-30 lg:hidden">
            {line ? (
                <svg className="tabbar__bg" width={geo.width} height={BAR} viewBox={`0 0 ${geo.width} ${BAR}`} aria-hidden="true">
                    <path className="tabbar__fill" d={`${line} V${BAR} H0 Z`} />
                    <path className="tabbar__pocket" d={`${line} V0 H0 Z`} />
                    <path className="tabbar__line" d={line} />
                </svg>
            ) : (
                <span className="tabbar__plain" aria-hidden="true" />
            )}
            <ul ref={listRef} className="relative mx-auto grid h-16 max-w-[720px] grid-cols-5">
                {items.map((item, i) => {
                    const active = i === activeIndex;
                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                aria-current={i === currentIndex ? 'page' : undefined}
                                className={`flex h-full flex-col items-center justify-center gap-0.5 pb-1 text-xs transition-colors duration-200 ${active ? 'font-bold text-ink' : 'font-medium text-ink-3 active:text-ink'}`}
                            >
                                <item.icon
                                    className={`text-2xl transition-[color,transform] duration-300 ease-out ${active ? 'tab-icon-on -translate-y-0.5 text-accent' : ''}`}
                                    weight={active ? 'fill' : undefined}
                                    aria-hidden="true"
                                />
                                {t(item.key)}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
