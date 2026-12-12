import { Head } from '@inertiajs/react';
import Brand from '@/Components/Brand';

/**
 * 403 / 404 / 500 / 503. The text comes from the server, because on an unknown URL
 * the shared props (translations, user) are not available.
 */
export default function Error({ status, title, text, home, homeUrl }) {
    return (
        <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-bg text-ink">
            <Head title={title} />
            <header className="mx-auto w-full max-w-[560px] px-5 pt-6">
                <Brand />
            </header>
            <main className="mx-auto w-full max-w-[560px] px-5 py-16">
                <p className="mono text-sm text-ink-3">{status}</p>
                <h1 className="mt-2 text-[40px] leading-[1.05] font-light tracking-[-0.035em]">{title}</h1>
                <p className="mt-3 text-[15px] text-ink-2">{text}</p>
                {/* A plain link (full reload), so the app starts again from a clean state. */}
                <a href={homeUrl} className="btn-primary mt-8">
                    {home}
                </a>
            </main>
            <footer className="border-t border-line px-5 py-4 text-center text-[12.5px] text-ink-3">Built with Brainster Next</footer>
        </div>
    );
}
