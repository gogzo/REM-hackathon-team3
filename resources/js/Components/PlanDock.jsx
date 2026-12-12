import { SealCheckIcon } from '@phosphor-icons/react';
import FloorPlan from '@/Components/FloorPlan';
import useT from '@/hooks/useT';
import { planStatus } from '@/lib/plan';

/**
 * The plan's running total and the confirm button. Phone: pinned above the tab bar (the mini plan shows
 * the effect of a slider further down the list). Desktop: part of the sticky left column.
 */
export default function PlanDock({ calc, rooms, canSubmit, processing, onSubmit, sentText, onShowLast, miniHidden }) {
    const { t } = useT();
    const total = calc.totalPercent;
    const status = planStatus(total, calc.rows.length);
    const tone = sentText ? 'text-pos' : total > 100 ? 'text-warn' : total === 100 ? 'text-pos' : 'text-ink-2';

    return (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-line-2 bg-surface lg:static lg:mt-6 lg:border-0 lg:bg-transparent">
            <div className="mx-auto grid max-w-[720px] gap-2.5 px-5 py-3 lg:max-w-none lg:px-0 lg:py-0">
                {!miniHidden && (
                    <div className="lg:hidden">
                        <FloorPlan rooms={rooms} mini />
                    </div>
                )}
                <div className="flex items-center justify-between gap-3">
                    <p role="status" aria-live="polite" className={`text-sm leading-snug ${tone}`}>
                        {sentText ? (
                            <span className="inline-flex items-center gap-1.5">
                                <SealCheckIcon aria-hidden="true" /> {sentText}
                            </span>
                        ) : (
                            <>
                                {t(status.key, status.params)}
                                {total > 100 && onShowLast && (
                                    <>
                                        {' '}
                                        <button type="button" onClick={onShowLast} className="font-semibold underline underline-offset-2">
                                            {t('plan.show')}
                                        </button>
                                    </>
                                )}
                            </>
                        )}
                    </p>
                    <span className="mono shrink-0 text-sm">{total}/100</span>
                </div>
                {sentText ? (
                    <p className="flex min-h-12 items-center justify-center gap-2 border border-pos text-[15px] font-medium text-pos">
                        <SealCheckIcon aria-hidden="true" /> {t('plan.status.submitted')}
                    </p>
                ) : (
                    <button type="button" onClick={onSubmit} disabled={!canSubmit} className="btn-primary w-full whitespace-normal">
                        {processing ? t('common.saving') : t('plan.confirm')}
                    </button>
                )}
            </div>
        </div>
    );
}
