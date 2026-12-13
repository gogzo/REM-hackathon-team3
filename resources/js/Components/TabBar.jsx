import { Link } from '@inertiajs/react';
import { useLayoutEffect, useRef, useState } from 'react';

const BAR = 64; // bar height without the safe area
const DEPTH = 58; // how far the pocket reaches down
const FILLET = 10; // the soft turn where the top line bends into the pocket
const BOTTOM = 18; // the pocket's rounded bottom

/**
 * The bar's top edge with the pocket centred on x = 0, reaching `reach` to each side. The drawing never
 * changes while the pocket moves: it is slid sideways with a CSS transform, which the browser runs off the
 * main thread, so the slide stays smooth while the next page is being rendered.
 */
function edge(reach, pocket) {
    const l = -pocket / 2;
    const r = pocket / 2;
    return [
        `M${-reach} 0.75 H${l - FILLET}`,
        `A${FILLET} ${FILLET} 0 0 1 ${l} ${FILLET}`,
        `V${DEPTH - BOTTOM}`,
        `A${BOTTOM} ${BOTTOM} 0 0 0 ${l + BOTTOM} ${DEPTH}`,
        `H${r - BOTTOM}`,
        `A${BOTTOM} ${BOTTOM} 0 0 0 ${r} ${DEPTH - BOTTOM}`,
        `V${FILLET}`,
        `A${FILLET} ${FILLET} 0 0 1 ${r + FILLET} 0.75`,
        `H${reach}`,
    ].join(' ');
}

/**
 * Phone navigation. The active tab sits in a pocket cut into the bar, so it reads as part of the page
 * above it (the line grammar: one continuous drawn line). The bar lives in the persistent PortalShell:
 * `activeIndex` moves on the tap (the pocket slides at once), `currentIndex` is the page actually shown.
 */
export default function TabBar({ items, activeIndex, currentIndex = activeIndex, label, t }) {
    const navRef = useRef(null);
    const listRef = useRef(null);
    const [geo, setGeo] = useState(null); // { width, pocket, centers: [x of each tab] }
    const [animate, setAnimate] = useState(false); // off while placing for the first time or after a resize

    // Measure once and again only when the bar's width really changes (rotation, window resize).
    useLayoutEffect(() => {
        const nav = navRef.current;
        const list = listRef.current;
        if (!nav || !list) return undefined;
        let frame = 0;
        let width = -1;
        const measure = () => {
            const n = nav.getBoundingClientRect();
            if (Math.abs(n.width - width) < 0.5) return;
            width = n.width;
            const tabs = [...list.children].map((li) => {
                const b = li.getBoundingClientRect();
                const text = li.querySelector('[data-label]')?.getBoundingClientRect().width ?? 0;
                return { cx: b.left - n.left + b.width / 2, w: b.width, text };
            });
            // One pocket size for every tab (wide enough for the longest label), so only its position changes.
            const pocket = Math.max(...tabs.map((tab) => Math.min(Math.max(Math.min(tab.w - 8, 84), tab.text + 16), tab.w + 18)));
            setAnimate(false);
            setGeo({ width: n.width, pocket, centers: tabs.map((tab) => tab.cx) });
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(nav);
        return () => {
            ro.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);

    const cx = geo?.centers[activeIndex];
    const line = geo ? edge(geo.width + geo.pocket, geo.pocket) : null;

    return (
        <nav ref={navRef} aria-label={label} className="tabbar fixed inset-x-0 bottom-0 z-30 lg:hidden">
            {line && cx !== undefined ? (
                <svg
                    className={`tabbar__bg ${animate ? 'is-animated' : ''}`}
                    width="1"
                    height={BAR}
                    style={{ transform: `translateX(${cx}px)` }}
                    data-pocket={geo.pocket}
                    aria-hidden="true"
                >
                    <path className="tabbar__fill" d={`${line} V${BAR} H${-(geo.width + geo.pocket)} Z`} />
                    <path className="tabbar__pocket" d={`${line} V0 H${-(geo.width + geo.pocket)} Z`} />
                    <path className="tabbar__line" d={line} />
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
                                // The pages are prefetched by the shell when the browser is idle (useNavTransition).
                                <Link href={item.href} aria-current={i === currentIndex ? 'page' : undefined} className={className}>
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
