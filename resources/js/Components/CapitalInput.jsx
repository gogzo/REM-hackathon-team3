import FormField from '@/Components/FormField';
import useT from '@/hooks/useT';
import { formatNumber } from '@/lib/format';

/** Whole euros, shown with thousands separators ("200.000") while typing. */
export default function CapitalInput({ value, onChange, error }) {
    const { t, locale } = useT();

    return (
        <FormField label={t('plan.capital_label')} error={error} hint={t('plan.capital_hint')}>
            {(a) => (
                <div className="relative">
                    <input
                        {...a}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={value ? formatNumber(value, locale) : ''}
                        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 9)) || 0)}
                        className="input pr-10 font-display text-2xl lining-nums tabular-nums"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-lg text-navy-600" aria-hidden="true">
                        €
                    </span>
                </div>
            )}
        </FormField>
    );
}
