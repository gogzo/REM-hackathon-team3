import { useId } from 'react';
import useT from '@/hooks/useT';
import { formatNumber } from '@/lib/format';

/** The number is the interface: whole euros, grouped while typing ("200.000"). */
export default function CapitalInput({ value, onChange, error }) {
    const { t, locale } = useT();
    const id = useId();
    const describedBy = [error && `${id}-error`, `${id}-hint`].filter(Boolean).join(' ');

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-ink">
                {t('plan.capital_label')}
            </label>
            <div className={`mt-1 flex items-baseline gap-2.5 border-b-2 pb-2 transition-colors focus-within:border-champ ${error ? 'border-warn' : 'border-ink'}`}>
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    value={value ? formatNumber(value, locale) : ''}
                    onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 9)) || 0)}
                    className="figure w-full min-w-0 flex-1 bg-transparent text-[44px] leading-tight text-ink outline-none placeholder:text-ink-3"
                />
                <span className="text-[28px] font-light text-ink-2" aria-hidden="true">
                    €
                </span>
            </div>
            <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink-3">
                {t('plan.capital_hint')}
            </p>
            {error && (
                <p id={`${id}-error`} className="mt-1 text-sm text-warn">
                    {error}
                </p>
            )}
        </div>
    );
}
