import useT from '@/hooks/useT';
import { planStatus } from '@/lib/plan';

const BAR = { navy: 'bg-navy-900', emerald: 'bg-emerald-600', loss: 'bg-loss-600' };

/**
 * Phone only: the running total, what is still missing and the confirm button, pinned above the bottom navigation.
 * The full PlanSummary (with the live status for screen readers) stays further down the page.
 */
export default function MobilePlanBar({ calc, canSubmit, processing, onSubmit }) {
    const { t } = useT();
    const total = calc.totalPercent;
    const status = planStatus(total, calc.rows.length);

    return (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-ivory-200 bg-white/95 shadow-[0_-6px_20px_rgba(11,20,36,0.06)] backdrop-blur lg:hidden">
            <div className="h-1 bg-ivory-200" aria-hidden="true">
                <div className={`h-full transition-[width] duration-300 ${BAR[status.bar]}`} style={{ width: `${Math.min(total, 100)}%` }} />
            </div>
            <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                    <p className="text-sm leading-tight">
                        <span className={`text-lg font-semibold tabular-nums ${total > 100 ? 'text-loss-600' : total === 100 ? 'text-emerald-700' : 'text-navy-900'}`}>
                            {total}%
                        </span>
                        <span className="text-navy-600"> / 100%</span>
                    </p>
                    <p className={`truncate text-xs font-medium ${status.tone}`}>{t(status.key, status.params)}</p>
                </div>
                <button type="button" onClick={onSubmit} disabled={!canSubmit} className="btn-primary min-h-11 shrink-0 px-5">
                    {processing ? t('common.saving') : t('plan.confirm')}
                </button>
            </div>
        </div>
    );
}
