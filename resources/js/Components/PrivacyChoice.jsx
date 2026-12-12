import { EyeOff, Eye } from 'lucide-react';
import useT from '@/hooks/useT';

/** Two radio cards: anonymous or visible to other investors. */
export default function PrivacyChoice({ value, onChange }) {
    const { t } = useT();
    const options = [
        { value: false, icon: EyeOff, title: t('profile.anonymous_choice'), text: t('profile.anonymous_desc') },
        { value: true, icon: Eye, title: t('profile.public_choice'), text: t('profile.public_desc') },
    ];

    return (
        <fieldset>
            <legend className="font-display text-xl font-semibold">{t('profile.privacy')}</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {options.map((o) => {
                    const checked = value === o.value;
                    return (
                        <label
                            key={String(o.value)}
                            className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne-500 ${
                                checked ? 'border-navy-900 bg-ivory-50' : 'border-ivory-200 bg-white'
                            }`}
                        >
                            <input type="radio" name="privacy" className="sr-only" checked={checked} onChange={() => onChange(o.value)} />
                            <o.icon className={`mt-0.5 size-5 shrink-0 ${checked ? 'text-navy-900' : 'text-navy-600'}`} aria-hidden="true" />
                            <span>
                                <span className="block font-medium text-navy-900">{o.title}</span>
                                <span className="mt-1 block text-sm text-navy-600">{o.text}</span>
                            </span>
                            <span
                                className={`ml-auto size-5 shrink-0 rounded-full border-2 ${checked ? 'border-navy-900 bg-navy-900 shadow-[inset_0_0_0_3px_white]' : 'border-ivory-200'}`}
                                aria-hidden="true"
                            />
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
