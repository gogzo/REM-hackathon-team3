import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import Brand from '@/Components/Brand';
import LanguageSwitch from '@/Components/LanguageSwitch';
import { skylineSvg } from '@/lib/elevation';

/** Sign-in and password pages: the form on the paper, a line drawing of buildings along the bottom. */
export default function GuestLayout({ title, children }) {
    const sky = useMemo(() => skylineSvg(), []);
    return (
        <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-bg text-ink">
            <Head title={title} />
            <header className="mx-auto flex w-full max-w-[560px] items-center justify-between px-5 pt-[calc(1rem+env(safe-area-inset-top))]">
                <Brand />
                <LanguageSwitch />
            </header>
            <main className="mx-auto w-full max-w-[560px] px-5 pt-12 pb-8">{children}</main>
            <footer className="border-t border-line-2 pb-[env(safe-area-inset-bottom)]">
                <div className="h-[200px] text-ink [&>svg]:h-full [&>svg]:w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sky }} />
                <p className="px-5 py-3 text-center text-[12.5px] text-ink-3">Built with Brainster Next</p>
            </footer>
        </div>
    );
}
