import { router } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** MK / EN. Saved to users.locale, or to the session for guests. */
export default function LanguageSwitch({ className = '' }) {
    const { t, locale } = useT();
    const change = (code) => {
        if (code !== locale) router.post('/locale', { locale: code }, { preserveScroll: true });
    };

    return (
        <div role="group" aria-label={t('locale.label')} className={`inline-grid grid-cols-2 border border-line-2 text-xs font-medium ${className}`}>
            {['mk', 'en'].map((code, i) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => change(code)}
                    aria-pressed={code === locale}
                    lang={code}
                    className={`min-h-10 min-w-11 px-2.5 uppercase transition-colors ${i ? 'border-l border-line-2' : ''} ${code === locale ? 'bg-ink text-on-ink' : 'text-ink-2 hover:bg-surface-2'}`}
                >
                    {code}
                </button>
            ))}
        </div>
    );
}
