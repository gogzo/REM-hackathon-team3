import useT from '@/hooks/useT';

/** Anonymous or named. The chosen option is fully inverted, so the choice reads at a glance. */
export default function PrivacyChoice({ value, onChange }) {
    const { t } = useT();
    const options = [
        { value: false, title: t('profile.anonymous_choice'), text: t('profile.anonymous_desc') },
        { value: true, title: t('profile.public_choice'), text: t('profile.public_desc') },
    ];

    return (
        <fieldset>
            <legend className="text-[19px] font-medium tracking-[-0.01em]">{t('profile.privacy')}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {options.map((o) => {
                    const checked = value === o.value;
                    return (
                        <label
                            key={String(o.value)}
                            className={`grid cursor-pointer grid-cols-[22px_1fr] gap-3 border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champ ${
                                checked ? 'border-ink bg-ink text-on-ink' : 'border-line-2 text-ink hover:bg-surface-2'
                            }`}
                        >
                            <input type="radio" name="privacy" className="sr-only" checked={checked} onChange={() => onChange(o.value)} />
                            <span className={`mt-0.5 grid size-5 place-items-center border ${checked ? 'border-on-ink' : 'border-ink-2'}`} aria-hidden="true">
                                {checked && <span className="size-2.5 bg-on-ink" />}
                            </span>
                            <span>
                                <span className="block font-medium">{o.title}</span>
                                <span className={`mt-0.5 block text-sm ${checked ? 'opacity-80' : 'text-ink-2'}`}>{o.text}</span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
