import FigureTag from '@/Components/FigureTag';
import ProgressBar from '@/Components/ProgressBar';
import useT from '@/hooks/useT';
import { formatEur, formatPct } from '@/lib/format';

/** Sticky total: X% / 100%, what is missing, the simulated weighted return and the confirm button. */
export default function PlanSummary({ calc, capital, canSubmit, processing, onSubmit }) {
    const { t, locale } = useT();
    const total = calc.totalPercent;
    const diff = total - 100;

    const status =
        diff > 0
            ? { text: t('plan.reduce_by', { n: diff }), tone: 'text-loss-600', bar: 'loss' }
            : diff < 0
              ? { text: t('plan.add_more', { n: -diff }), tone: 'text-navy-600', bar: 'navy' }
              : { text: t('plan.ready'), tone: 'text-emerald-700', bar: 'emerald' };

    return (
        <div className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-[0_8px_30px_rgba(11,20,36,0.06)]">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-navy-600">{t('plan.total_allocation')}</span>
                <span className="figure text-2xl text-navy-900">
                    <span className={diff > 0 ? 'text-loss-600' : ''}>{total}%</span>
                    <span className="text-navy-600"> / 100%</span>
                </span>
            </div>
            <ProgressBar value={Math.min(total, 100)} tone={status.bar} label={t('plan.total_allocation')} className="mt-3" />
            <p role="status" aria-live="polite" className={`mt-2 text-sm font-medium ${status.tone}`}>
                {status.text}
            </p>

            <dl className="mt-4 space-y-2 border-t border-ivory-200 pt-4 text-sm">
                <div className="flex justify-between gap-3">
                    <dt className="text-navy-600">{t('plan.capital')}</dt>
                    <dd className="font-medium tabular-nums">{formatEur(capital, locale)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                    <dt className="text-navy-600">{t('plan.allocated')}</dt>
                    <dd className="font-medium tabular-nums">{formatEur(calc.totalAmount, locale)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-navy-600">
                        {t('plan.weighted_return')} <FigureTag type="simulated" />
                    </dt>
                    <dd className="font-semibold tabular-nums text-emerald-700">{formatPct(calc.weightedReturn)}</dd>
                </div>
            </dl>

            <button type="button" onClick={onSubmit} disabled={!canSubmit} className="btn-primary mt-5 w-full">
                {processing ? t('common.saving') : t('plan.confirm')}
            </button>
            <p className="mt-3 text-center text-xs text-navy-600">{t('plan.not_an_order')}</p>
        </div>
    );
}
