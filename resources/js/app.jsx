import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { IconContext } from '@phosphor-icons/react';
import { createRoot } from 'react-dom/client';
import AdminShell from '@/Layouts/AdminShell';
import PortalShell from '@/Layouts/PortalShell';

const pages = import.meta.glob('./Pages/**/*.jsx');

// One icon family, one weight, everywhere.
const ICONS = { weight: 'light', size: '1.25em', mirrored: false };

createInertiaApp({
    title: (title) => (title ? `${title} · REM INVEST` : 'REM INVEST'),
    resolve: (name) => {
        const page = pages[`./Pages/${name}.jsx`];
        if (!page) throw new Error(`Page not found: ${name}`);
        return page();
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <IconContext.Provider value={ICONS}>
                <App {...props} />
            </IconContext.Provider>,
        );
    },
    // The portal's frame stays mounted between its pages, so the navigation can animate from tab to tab.
    layout: (name) => (name.startsWith('Portal/') ? PortalShell : name.startsWith('Admin/') ? AdminShell : undefined),
    progress: { color: '#C8102E' },
    // Links marked `prefetch` fetch their page while the pointer rests on them; like the tabs (useNavTransition),
    // the answer is kept for a minute. Any change (a non-GET request) flushes it, and so does logging out.
    defaults: { prefetch: { cacheFor: 60_000 } },
});
