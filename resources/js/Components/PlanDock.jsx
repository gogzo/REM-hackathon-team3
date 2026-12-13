import { ArrowRightIcon, SealCheckIcon } from '@phosphor-icons/react';
import FloorPlan from '@/Components/FloorPlan';
import useT from '@/hooks/useT';
import { formatEur } from '@/lib/format';
import { planStatus } from '@/lib/plan';

/**
 * The plan's running total and the next action. Phone: pinned above the tab bar (the mini plan shows
 * the effect of a slider further down the list). Desktop: part of the sticky left column.
 *
 * Step one ends in "Next: projects"; step two sends the plan.
 */
export default function PlanDock({ step, calc, rooms, capital, inProjects, overBudget, canNext, canSubmit, processing, onNext, onSubmit, sentText, sentLabel, onShowLast, miniHidden }) {
    const { t, locale } = useT();
    const total = calc.totalPercent;
    const status = planStatus(total, calc.rows.length);
    const projectsStep = step === 'projects';

    let message;
    let tone = 'text-ink-2';
    if (projectsStep && sentText) {
        message = (
            <span className="inline-flex items-center gap-1.5">
                <SealCheckIcon aria-hidden="true" /> {sentText}
            </span>
        );
        tone = 'text-pos';
    } else if (projectsStep) {
        message = overBudget ? t('plan.dock_over') : t('plan.dock_projects', { n: formatEur(inProjects, locale), total: formatEur(capital ?? 0, locale) });
        tone = overBudget ? 'font-semibold text-warn' : 'text-ink-2';
    } else if (!capital) {
        // Nothing to split until REM sets the capital.
        message = t('plan.capital_missing');
        tone = 'font-semibold text-warn';
    } else {
        message = (
            <>
                {t(status.key, status.params)}
                {total > 100 && onShowLast && (
                    <>
                        {' '}
                        <button type="button" onClick={onShowLast} className="font-bold underline underline-offset-2">
                            {t('plan.show')}
                        </button>
                    </>
                )}
            </>
        );
        tone = total > 100 ? 'font-semibold text-warn' : total === 100 ? 'font-semibold text-pos' : 'text-ink-2';
    }

    return (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-ink bg-surface lg:static lg:mt-6 lg:border-0 lg:bg-transparent">
            <div className="mx-auto grid max-w-[720px] px-4 pt-3 pb-2.5 lg:max-w-none lg:px-0 lg:py-0">
                {/* The mini plan slides in once the big one has scrolled away, instead of popping in. */}
                <div className={`reveal lg:hidden ${miniHidden ? '' : 'is-open'}`}>
                    <div>
                        <div className="pb-2.5">
                            <FloorPlan rooms={rooms} mini />
                        </div>
                    </div>
                </div>
                {/* Room for two lines, so the button does not move up and down as the message changes. */}
                <div className="flex min-h-[2lh] items-center justify-between gap-3 text-sm leading-snug">
                    <p role="status" aria-live="polite" className={`text-sm leading-snug ${tone}`}>
                        {message}
                    </p>
                    {!projectsStep && <span className="mono shrink-0 text-sm text-ink">{total}/100</span>}
                </div>
                <div className="mt-2.5">
                    {projectsStep ? (
                        sentText ? (
                            <p className="flex min-h-12 items-center justify-center gap-2 border-2 border-pos text-base font-bold text-pos">
                                <SealCheckIcon aria-hidden="true" /> {sentLabel ?? t('plan.status.submitted')}
                            </p>
                        ) : (
                            <button type="button" onClick={onSubmit} disabled={!canSubmit} className="btn-primary w-full whitespace-normal">
                                {processing ? t('common.saving') : t('plan.confirm')}
                            </button>
                        )
                    ) : (
                        <button type="button" onClick={onNext} disabled={!canNext} className="btn-primary w-full whitespace-normal">
                            {t('plan.next_projects')} <ArrowRightIcon aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
