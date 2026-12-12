import { router } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** MK / EN toggle. Saved to users.locale, or to the session for guests. */
export default function LanguageSwitch({ tone = 'dark' }) {
    const { t, locale } = useT();
    const base = tone === 'dark' ? 'border-ivory-50/20 text-ivory-100' : 'border-ivory-200 text-navy-900';
    const active = tone === 'dark' ? 'bg-champagne-400 text-navy-950' : 'bg-navy-900 text-ivory-50';

    const change = (code) => {
        if (code !== locale) router.post('/locale', { locale: code }, { preserveScroll: true });
    };

    return (
        <div role="group" aria-label={t('locale.label')} className={`inline-flex rounded-full border p-0.5 text-xs font-semibold ${base}`}>
            {['mk', 'en'].map((code) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => change(code)}
                    aria-pressed={code === locale}
                    lang={code}
                    className={`min-h-9 min-w-11 rounded-full px-2.5 uppercase ${code === locale ? active : ''}`}
                >
                    {code}
                </button>
            ))}
        </div>
    );
}
