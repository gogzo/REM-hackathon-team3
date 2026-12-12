import { CheckCircleIcon, XIcon } from '@phosphor-icons/react';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import useT from '@/hooks/useT';

/** Shows the session's flash "success" message (a translation key) after a redirect. */
export default function Toast() {
    const { flash } = usePage().props;
    const { t } = useT();
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (!flash?.success) return undefined;
        setMessage(flash.success);
        const timer = setTimeout(() => setMessage(null), 6000);
        return () => clearTimeout(timer);
    }, [flash?.success]);

    return (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 flex justify-center px-4">
            {message && (
                <div className="pointer-events-auto flex max-w-md items-center gap-3 bg-ink px-4 py-3 text-[15px] text-on-ink">
                    <CheckCircleIcon className="shrink-0 text-lg text-emerald-300" aria-hidden="true" />
                    <p className="flex-1">{t(message)}</p>
                    <button type="button" onClick={() => setMessage(null)} className="-m-2 grid size-11 place-items-center" aria-label={t('common.close')}>
                        <XIcon aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
