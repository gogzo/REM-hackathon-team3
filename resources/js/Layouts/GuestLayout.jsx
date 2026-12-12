import { Head } from '@inertiajs/react';
import Brand from '@/Components/Brand';
import LanguageSwitch from '@/Components/LanguageSwitch';

export default function GuestLayout({ title, children }) {
    return (
        <div className="flex min-h-screen flex-col bg-navy-950 text-ivory-50">
            <Head title={title} />
            <header className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-8">
                <Brand />
                <LanguageSwitch />
            </header>
            <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
                <div className="rounded-2xl bg-ivory-50 p-6 text-navy-900 shadow-sm sm:p-8">{children}</div>
            </main>
            <footer className="pb-6 text-center text-xs text-ivory-100/60">Built with Brainster Next</footer>
        </div>
    );
}
