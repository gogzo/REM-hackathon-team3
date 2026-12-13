import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/**
 * Shared by the portal and admin frames (persistent layouts):
 * - `pending`: the nav item of a page that is still loading, so the marker moves on the tap;
 * - the items' pages are prefetched, and the prefetch cache is flushed and refilled after any change
 *   (a non-GET request), so a tap swaps the page at once without ever showing stale data.
 *
 * @param {(url: string|URL) => number} indexOf  nav item of a URL (-1 = none)
 * @param {string[]} hrefs  pages to keep prefetched
 */
export default function useNavTransition(indexOf, hrefs, cacheFor = '1m') {
    const [pending, setPending] = useState(null);

    useEffect(() => {
        const prefetchAll = () => hrefs.forEach((href) => router.prefetch(href, { method: 'get' }, { cacheFor }));

        // Fetch the other pages only once this one has loaded and the browser has nothing else to do, so they
        // never compete with the page, its images and fonts (they used to start on mount).
        const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 600));
        const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
        let idleHandle = null;
        const prefetchWhenIdle = () => {
            idleHandle = idle(prefetchAll, { timeout: 2500 });
        };
        if (document.readyState === 'complete') prefetchWhenIdle();
        else window.addEventListener('load', prefetchWhenIdle, { once: true });

        // Inertia reports background prefetches as visits too; they must not move the marker (it would flick
        // through every prefetched item) nor clear a tap that is still on its way.
        const offStart = router.on('start', (e) => {
            const { visit } = e.detail;
            if (visit.prefetch) return;
            const i = visit.method === 'get' ? indexOf(visit.url) : -1;
            setPending(i >= 0 && i !== indexOf(window.location.pathname) ? i : null);
        });
        const offFinish = router.on('finish', (e) => {
            const { visit } = e.detail;
            if (visit.prefetch) return;
            setPending(null);
            if (visit.method !== 'get' && visit.completed) {
                router.flushAll();
                setTimeout(prefetchAll, 300);
            }
        });
        return () => {
            window.removeEventListener('load', prefetchWhenIdle);
            if (idleHandle !== null) cancelIdle(idleHandle);
            offStart();
            offFinish();
        };
        // The nav is fixed for the life of the frame.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return pending;
}
