import { LockSimpleIcon } from '@phosphor-icons/react';
import useT from '@/hooks/useT';
import { formatNumber } from '@/lib/format';

/** The investor's capital. REM sets it on the account; the investor reads it but cannot change it. */
export default function CapitalDisplay({ value, error }) {
    const { t, locale } = useT();

    return (
        <div>
            <p className="flex items-baseline justify-between gap-3">
                <span className="label-caps">{t('plan.capital_label')}</span>
                <span className="inline-flex items-center gap-1.5 text-sm text-ink-3">
                    <LockSimpleIcon aria-hidden="true" />
                    {t('plan.capital_by_rem')}
                </span>
            </p>
            {value ? (
                <p className="mt-1 flex items-baseline gap-2.5 border-b-2 border-ink pb-2">
                    <span className="figure flex-1 text-[40px] leading-tight text-ink lg:text-[44px]">{formatNumber(value, locale)}</span>
                    <span className="text-[28px] font-bold text-ink-2" aria-hidden="true">
                        €
                    </span>
                    <span className="sr-only">EUR</span>
                </p>
            ) : (
                <p className="mt-2 border-b-2 border-dashed border-line-2 pb-3 text-base text-ink-2">{t('plan.capital_missing')}</p>
            )}
            {error && (
                <p role="alert" className="mt-1 text-sm font-semibold text-warn">
                    {error}
                </p>
            )}
        </div>
    );
}
