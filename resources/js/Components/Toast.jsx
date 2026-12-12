import { usePage } from '@inertiajs/react';
import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import useT from '@/hooks/useT';

/** Shows the session's flash "success" message (a translation key) after a redirect. */
export default function Toast() {
    const { flash } = usePage().props;
    const { t } = useT();
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (!flash?.success) return;
        setMessage(flash.success);
        const timer = setTimeout(() => setMessage(null), 6000);
        return () => clearTimeout(timer);
    }, [flash?.success]);

    return (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
            {message && (
                <div className="pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border border-ivory-200 bg-white px-4 py-3 text-sm text-navy-900 shadow-lg">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <p className="flex-1">{t(message)}</p>
                    <button type="button" onClick={() => setMessage(null)} className="-m-2 p-2 text-navy-600" aria-label={t('common.close')}>
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
