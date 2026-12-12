import { ArrowCounterClockwiseIcon, EqualsIcon, PencilSimpleLineIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import AllocationCard from '@/Components/AllocationCard';
import CapitalDisplay from '@/Components/CapitalDisplay';
import Disclaimer from '@/Components/Disclaimer';
import FigureTag from '@/Components/FigureTag';
import FloorPlan from '@/Components/FloorPlan';
import PlanDock from '@/Components/PlanDock';
import PlanSteps from '@/Components/PlanSteps';
import ProjectSplit from '@/Components/ProjectSplit';
import usePlanDraft from '@/hooks/usePlanDraft';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDayMonth, formatEur, formatPct } from '@/lib/format';
import { amount } from '@/lib/plan';
import { patternFor } from '@/lib/patterns';

export default function Investments({ capital, categories, projects, plan }) {
    const { t, locale, pick } = useT();
    const draft = usePlanDraft(plan, categories, projects, capital);
    const { form, calc } = draft;
    // The dashboard links straight to step two (?step=projects) when step one is already complete.
    const [step, setStep] = useState(() =>
        typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('step') === 'projects' && draft.stepOneDone ? 'projects' : 'categories',
    );
    const [sent, setSent] = useState(false);
    const [focusId, setFocusId] = useState(null);
    const [focusPart, setFocusPart] = useState(null);
    const [lastChanged, setLastChanged] = useState(null);
    const [planInView, setPlanInView] = useState(true);
    const planRef = useRef(null);
    const headRef = useRef(null);

    // While the big plan is on screen, the mini plan in the bottom bar would only repeat it.
    useEffect(() => {
        const el = planRef.current;
        if (!el) return undefined;
        const io = new IntersectionObserver(([e]) => setPlanInView(e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const submitted = !!plan && plan.status !== 'draft';
    const changed = submitted && form.isDirty;
    // Line grammar: a plan that is not sent (or has unsent changes) is drawn with dashed walls.
    const drawnAsDraft = !submitted || form.isDirty;
    const onProjects = step === 'projects';

    const rooms = categories
        .filter((c) => c.id in draft.allocations)
        .map((c) => {
            const percent = draft.allocations[c.id] ?? 0;
            const info = draft.byCategory[c.id];
            return {
                id: c.id,
                label: pick(c, 'short'),
                percent,
                amount: formatEur(amount(draft.capital, percent), locale),
                pattern: patternFor(c),
                budget: info.budget,
                parts: onProjects ? info.projects.map((p) => ({ id: p.id, v: draft.amounts[p.id] ?? 0, locked: (draft.locked[p.id] ?? 0) > 0 })) : [],
            };
        });
    const planLabel = t('plan.aria', { list: rooms.filter((r) => r.percent > 0).map((r) => `${r.label} ${r.percent}%`).join(', ') || t('plan.pick_first') });

    const setPercent = (id, value, clamp) => {
        setLastChanged(id);
        draft.setPercent(id, value, clamp);
    };
    const toggle = (id) => {
        setLastChanged(id);
        draft.toggle(id);
    };
    const showLast = () => {
        const id = lastChanged && lastChanged in draft.allocations ? lastChanged : rooms.slice().sort((a, b) => b.percent - a.percent)[0]?.id;
        const row = id && document.getElementById(`cat-${id}`);
        if (!row) return;
        row.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        row.querySelector('input[type=range]')?.focus({ preventScroll: true });
    };

    const goTo = (next) => {
        if (next === 'projects' && !draft.stepOneDone) return;
        setStep(next);
        // Start the new step from its top, and tell screen readers where they are.
        requestAnimationFrame(() => {
            headRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
            headRef.current?.focus({ preventScroll: true });
        });
    };

    // If step one stops adding up to 100%, step two is not available any more.
    useEffect(() => {
        if (onProjects && !draft.stepOneDone) setStep('categories');
    }, [onProjects, draft.stepOneDone]);

    const submit = () => {
        setSent(false);
        draft.submit({
            onSuccess: () => {
                form.setDefaults();
                setSent(true);
            },
        });
    };
    const canSubmit = draft.canSubmit && (!submitted || form.isDirty || draft.capitalChanged);
    const sentText =
        submitted && !form.isDirty && !draft.capitalChanged
            ? plan.status === 'reviewed'
                ? t('plan.reviewed_caption', { date: formatDayMonth(plan.reviewed_at, locale) })
                : t('plan.sent_caption', { date: formatDayMonth(plan.submitted_at, locale) })
            : null;
    const errors = Object.entries(form.errors).filter(([key]) => key !== 'capital');
    const chosen = categories.filter((c) => c.id in draft.allocations);

    return (
        <PortalLayout title={t('plan.page_title')}>
            <p className="-mt-2 mb-5 max-w-[46ch] text-base text-ink-2">{t('plan.subtitle')}</p>
            <PlanSteps step={step} onStep={goTo} canProjects={draft.stepOneDone} />

            <div className="grid gap-x-16 lg:grid-cols-2 lg:items-start">
                <div className="lg:sticky lg:top-20">
                    <CapitalDisplay value={capital} error={form.errors.capital} />
                    {draft.capitalChanged && (
                        <p role="status" className="mt-3 border-l-4 border-accent bg-surface-2 px-3 py-2 text-sm text-ink">
                            {t('plan.capital_changed', { from: formatEur(plan.capital, locale), to: formatEur(capital, locale) })}
                        </p>
                    )}

                    <div ref={planRef} className="mt-6">
                        <FloorPlan
                            rooms={rooms}
                            draft={drawnAsDraft}
                            highlight={onProjects ? null : focusId}
                            highlightPart={focusPart}
                            ariaLabel={planLabel}
                            labels={{ free: t('plan.free'), over: t('plan.over'), empty: t('plan.pick_first') }}
                        />
                    </div>
                    {onProjects && (
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2 lg:text-sm" aria-hidden="true">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="inline-block size-3.5 border border-dashed border-ink" /> {t('plan.legend_planned')}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="inline-block size-3.5 border-2 border-ink bg-ink/45" /> {t('plan.legend_in_use')}
                            </span>
                        </p>
                    )}

                    {changed && (
                        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-2">
                            <PencilSimpleLineIcon aria-hidden="true" />
                            {t('plan.changed')}
                            <button type="button" onClick={() => form.reset()} className="inline-flex min-h-9 items-center gap-1 font-bold text-ink underline underline-offset-2">
                                <ArrowCounterClockwiseIcon aria-hidden="true" />
                                {t('plan.restore')}
                            </button>
                        </p>
                    )}

                    <p className="mt-4 flex items-baseline justify-between gap-3 text-sm text-ink-2">
                        <span className="flex flex-wrap items-center gap-2">
                            {t('plan.weighted_return')} <FigureTag type="simulated" />
                        </span>
                        <span className="figure text-lg text-ink">{calc.totalPercent ? formatPct(calc.weightedReturn) : '-'}</span>
                    </p>

                    {sent && (
                        <div role="status" className="mt-4 grid grid-cols-[22px_1fr] gap-2.5 border-2 border-pos p-3 text-base text-ink-2">
                            <ShieldCheckIcon className="mt-0.5 text-lg text-pos" aria-hidden="true" />
                            <p>
                                <b className="font-bold text-ink">{t('plan.sent')}</b> {t('plan.next_steps')}
                            </p>
                        </div>
                    )}

                    <PlanDock
                        step={step}
                        calc={calc}
                        rooms={rooms}
                        capital={capital}
                        inProjects={draft.inProjects}
                        overBudget={draft.overBudget.length > 0}
                        canNext={draft.stepOneDone}
                        canSubmit={canSubmit}
                        processing={form.processing}
                        onNext={() => goTo('projects')}
                        onSubmit={submit}
                        sentText={sentText}
                        sentLabel={plan?.status === 'reviewed' ? t('plan.status.reviewed') : t('plan.status.submitted')}
                        onShowLast={showLast}
                        miniHidden={planInView}
                    />
                    <p className="mt-3 hidden text-[13px] text-ink-3 lg:block lg:text-sm">{t('plan.not_an_order')}</p>
                </div>

                <section aria-labelledby="step-h" className="mt-10 lg:mt-0">
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 id="step-h" ref={headRef} tabIndex={-1} className="type-h3 scroll-mt-20 outline-none">
                                {onProjects ? t('plan.choose_projects') : t('plan.choose_sectors')}
                            </h2>
                            <p className="mt-1 text-sm text-ink-2 lg:text-base">{onProjects ? t('plan.projects_hint') : t('plan.sectors_hint')}</p>
                        </div>
                        {!onProjects && Object.keys(draft.allocations).length >= 2 && calc.totalPercent !== 100 && (
                            <button type="button" onClick={draft.spreadEvenly} className="btn-quiet">
                                <EqualsIcon aria-hidden="true" /> {t('plan.split_evenly')}
                            </button>
                        )}
                    </div>

                    {onProjects ? (
                        <div className="grid gap-6">
                            {chosen.map((category) => (
                                <ProjectSplit
                                    key={category.id}
                                    category={category}
                                    percent={draft.allocations[category.id]}
                                    info={draft.byCategory[category.id]}
                                    amounts={draft.amounts}
                                    locked={draft.locked}
                                    onAmount={draft.setAmount}
                                    onRest={draft.fillRest}
                                    onFocusPart={setFocusPart}
                                />
                            ))}
                            <button type="button" onClick={() => goTo('categories')} className="btn-secondary justify-self-start">
                                {t('plan.back_categories')}
                            </button>
                        </div>
                    ) : (
                        <ul>
                            {categories.map((category) => {
                                const selected = category.id in draft.allocations;
                                const percent = draft.allocations[category.id] ?? 0;
                                return (
                                    <AllocationCard
                                        key={category.id}
                                        category={category}
                                        selected={selected}
                                        percent={percent}
                                        amount={amount(draft.capital, percent)}
                                        minPercent={draft.minPercent(category.id)}
                                        lockedAmount={draft.byCategory[category.id]?.locked ?? 0}
                                        onToggle={() => toggle(category.id)}
                                        onPercent={(value, clamp) => setPercent(category.id, value, clamp)}
                                        onFocusRange={setFocusId}
                                    />
                                );
                            })}
                        </ul>
                    )}

                    {errors.length > 0 && (
                        <ul role="alert" className="mt-4 grid gap-1 border-2 border-warn p-4 text-sm font-semibold text-warn">
                            {errors.map(([key, message]) => (
                                <li key={key}>{message}</li>
                            ))}
                        </ul>
                    )}
                    <Disclaimer className="mt-4" />
                    <p className="mt-1 text-[13px] text-ink-3 lg:hidden">{t('plan.not_an_order')}</p>
                </section>
            </div>

            {/* Room for the pinned bottom bar, so the last item is never hidden behind it. */}
            <div className="h-44 lg:hidden" aria-hidden="true" />
        </PortalLayout>
    );
}
