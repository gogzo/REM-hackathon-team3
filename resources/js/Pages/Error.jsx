import { Head } from '@inertiajs/react';
import Brand from '@/Components/Brand';

/**
 * 403 / 404 / 500 / 503. The text comes from the server, because on an unknown URL
 * the shared props (translations, user) are not available.
 */
export default function Error({ status, title, text, home, homeUrl }) {
    return (
        <div className="flex min-h-screen flex-col bg-navy-950 text-ivory-50">
            <Head title={title} />
            <header className="mx-auto w-full max-w-md px-5 pt-8">
                <Brand />
            </header>
            <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
                <div className="rounded-2xl bg-ivory-50 p-6 text-navy-900 sm:p-8">
                    <p className="label-caps text-champagne-700">{status}</p>
                    <h1 className="mt-2 font-display text-3xl font-semibold">{title}</h1>
                    <p className="mt-3 text-sm text-navy-600">{text}</p>
                    {/* A plain link (full reload), so the app starts again from a clean state. */}
                    <a href={homeUrl} className="btn-primary mt-6">
                        {home}
                    </a>
                </div>
            </main>
            <footer className="pb-6 text-center text-xs text-ivory-100/60">Built with Brainster Next</footer>
        </div>
    );
}
