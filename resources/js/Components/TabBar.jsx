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
    const fillRef = useRef(null);
    const pocketRef = useRef(null);
    const lineRef = useRef(null);
    const posRef = useRef(lastCenter); // where the pocket is drawn right now (also mid-slide)
    const [geo, setGeo] = useState(null); // { width, cx, pocket } at rest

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
            // Wide enough for the label too (e.g. "Инвеститори"), but never much wider than the tab.
            const label = li.querySelector('[data-label]')?.getBoundingClientRect().width ?? 0;
            const pocket = Math.min(Math.max(Math.min(b.width - 8, 84), label + 16), b.width + 18);
            return { width: n.width, cx: b.left - n.left + b.width / 2, pocket };
        };

        // The slide draws straight into the SVG (no React render per frame), so it stays smooth on slow phones.
        const draw = (width, cx, pocket) => {
            const line = edge(width, cx, pocket);
            fillRef.current?.setAttribute('d', `${line} V${BAR} H0 Z`);
            pocketRef.current?.setAttribute('d', `${line} V0 H0 Z`);
            lineRef.current?.setAttribute('d', line);
        };

        const place = (animate) => {
            const to = target();
            if (!to) return setGeo(null);
            const from = posRef.current;
            lastCenter = to.cx;
            const still = !animate || from === null || Math.abs(from - to.cx) < 1 || !fillRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (still) {
                posRef.current = to.cx;
                draw(to.width, to.cx, to.pocket); // in case a slide was cut short mid-way
                return setGeo(to);
            }
            const start = performance.now();
            const step = (now) => {
                const k = ease(Math.min(1, (now - start) / 420));
                posRef.current = from + (to.cx - from) * k;
                draw(to.width, posRef.current, to.pocket);
                if (k < 1) frame = requestAnimationFrame(step);
                else setGeo(to);
            };
            frame = requestAnimationFrame(step);
        };

        place(true);
        placeRef.current = place;
        return () => cancelAnimationFrame(frame); // a new tap takes over from where the pocket is now
    }, [activeIndex]);

    // Only a real change of width re-places the pocket. (ResizeObserver also reports once when it starts
    // observing; reacting to that would cut every slide short, so the first report is ignored.)
    const placeRef = useRef(null);
    useLayoutEffect(() => {
        const nav = navRef.current;
        if (!nav) return undefined;
        let width = nav.getBoundingClientRect().width;
        const ro = new ResizeObserver(([entry]) => {
            const w = entry.contentRect.width;
            if (Math.abs(w - width) < 0.5) return;
            width = w;
            placeRef.current?.(false);
        });
        ro.observe(nav);
        return () => ro.disconnect();
    }, []);

    const line = geo ? edge(geo.width, geo.cx, geo.pocket) : null;

    return (
        <nav ref={navRef} aria-label={label} className="tabbar fixed inset-x-0 bottom-0 z-30 lg:hidden">
            {line ? (
                <svg className="tabbar__bg" width={geo.width} height={BAR} viewBox={`0 0 ${geo.width} ${BAR}`} aria-hidden="true">
                    <path ref={fillRef} className="tabbar__fill" d={`${line} V${BAR} H0 Z`} />
                    <path ref={pocketRef} className="tabbar__pocket" d={`${line} V0 H0 Z`} />
                    <path ref={lineRef} className="tabbar__line" d={line} />
                </svg>
            ) : (
                <span className="tabbar__plain" aria-hidden="true" />
            )}
            <ul ref={listRef} className="relative mx-auto grid h-16 max-w-[720px] grid-cols-5">
                {items.map((item, i) => {
                    const active = i === activeIndex;
                    const className = `flex h-full w-full flex-col items-center justify-center gap-0.5 pb-1 text-[13px] transition-colors duration-200 ${active ? 'font-bold text-ink' : 'font-medium text-ink-3 active:text-ink'}`;
                    const inner = (
                        <>
                            <span className="relative">
                                <item.icon
                                    className={`text-2xl transition-[color,transform] duration-300 ease-out ${active ? 'tab-icon-on -translate-y-0.5 text-accent' : ''}`}
                                    weight={active ? 'fill' : undefined}
                                    aria-hidden="true"
                                />
                                {item.dot && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-accent ring-2 ring-(--surface-2)" aria-hidden="true" />}
                            </span>
                            <span data-label className="whitespace-nowrap">
                                {t(item.key)}
                            </span>
                            {item.dotLabel && <span className="sr-only">, {item.dotLabel}</span>}
                        </>
                    );
                    return (
                        <li key={item.href ?? item.key}>
                            {item.onClick ? (
                                // A tab that opens something on the page (e.g. "More") instead of another page.
                                <button type="button" onClick={item.onClick} aria-expanded={item.expanded} aria-current={i === currentIndex ? 'page' : undefined} className={className}>
                                    {inner}
                                </button>
                            ) : (
                                <Link href={item.href} prefetch="mount" cacheFor="1m" aria-current={i === currentIndex ? 'page' : undefined} className={className}>
                                    {inner}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
