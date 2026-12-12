import { ArrowCounterClockwiseIcon, EqualsIcon, PencilSimpleLineIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import AllocationCard from '@/Components/AllocationCard';
import CapitalInput from '@/Components/CapitalInput';
import Disclaimer from '@/Components/Disclaimer';
import FigureTag from '@/Components/FigureTag';
import FloorPlan from '@/Components/FloorPlan';
import PlanDock from '@/Components/PlanDock';
import usePlanDraft from '@/hooks/usePlanDraft';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { formatDayMonth, formatEur, formatPct } from '@/lib/format';
import { amount } from '@/lib/plan';
import { patternFor } from '@/lib/patterns';

export default function Investments({ categories, plan }) {
    const { t, locale, pick } = useT();
    const draft = usePlanDraft(plan, categories);
    const { form, calc } = draft;
    const [sent, setSent] = useState(false);
    const [focusId, setFocusId] = useState(null);
    const [lastChanged, setLastChanged] = useState(null);
    const [planInView, setPlanInView] = useState(true);
    const planRef = useRef(null);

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

    const rooms = categories
        .filter((c) => c.id in draft.allocations)
        .map((c) => {
            const percent = draft.allocations[c.id] ?? 0;
            return { id: c.id, label: pick(c, 'short'), percent, amount: formatEur(amount(draft.capital, percent), locale), pattern: patternFor(c) };
        });
    const planLabel = t('plan.aria', { list: rooms.filter((r) => r.percent > 0).map((r) => `${r.label} ${r.percent}%`).join(', ') || t('plan.pick_first') });

    const setPercent = (id, value) => {
        setLastChanged(id);
        draft.setPercent(id, value);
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

    const submit = () => {
        setSent(false);
        draft.submit({
            onSuccess: () => {
                form.setDefaults();
                setSent(true);
            },
        });
    };
    const canSubmit = draft.canSubmit && (!submitted || form.isDirty);
    const sentText = submitted && !form.isDirty ? t('plan.sent_caption', { date: formatDayMonth(plan.submitted_at, locale) }) : null;
    const errors = Object.entries(form.errors).filter(([key]) => key !== 'capital');

    return (
        <PortalLayout title={t('plan.page_title')}>
            <p className="-mt-2 mb-6 max-w-[46ch] text-[15px] text-ink-2">{t('plan.subtitle')}</p>

            <div className="grid gap-x-16 lg:grid-cols-2 lg:items-start">
                <div className="lg:sticky lg:top-20">
                    <CapitalInput value={draft.capital} onChange={draft.setCapital} error={form.errors.capital} />

                    <div ref={planRef} className="mt-6">
                        <FloorPlan
                            rooms={rooms}
                            draft={drawnAsDraft}
                            highlight={focusId}
                            ariaLabel={planLabel}
                            labels={{ free: t('plan.free'), over: t('plan.over'), empty: t('plan.pick_first') }}
                        />
                    </div>

                    {changed && (
                        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-2">
                            <PencilSimpleLineIcon aria-hidden="true" />
                            {t('plan.changed')}
                            <button type="button" onClick={() => form.reset()} className="inline-flex min-h-9 items-center gap-1 font-medium text-ink underline underline-offset-2">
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
                        <div role="status" className="mt-4 grid grid-cols-[22px_1fr] gap-2.5 border border-line-2 p-3 text-[15px] text-ink-2">
                            <ShieldCheckIcon className="mt-0.5 text-lg text-pos" aria-hidden="true" />
                            <p>
                                <b className="font-medium text-ink">{t('plan.sent')}</b> {t('plan.next_steps')}
                            </p>
                        </div>
                    )}

                    <PlanDock
                        calc={calc}
                        rooms={rooms}
                        canSubmit={canSubmit}
                        processing={form.processing}
                        onSubmit={submit}
                        sentText={sentText}
                        onShowLast={showLast}
                        miniHidden={planInView}
                    />
                    <p className="mt-3 hidden text-[13px] text-ink-3 lg:block">{t('plan.not_an_order')}</p>
                </div>

                <section aria-labelledby="cats-h" className="mt-10 lg:mt-0">
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 id="cats-h" className="text-[19px] font-medium tracking-[-0.01em]">
                                {t('plan.choose_sectors')}
                            </h2>
                            <p className="mt-1 text-sm text-ink-2">{t('plan.sectors_hint')}</p>
                        </div>
                        {Object.keys(draft.allocations).length >= 2 && calc.totalPercent !== 100 && (
                            <button type="button" onClick={draft.spreadEvenly} className="btn-quiet">
                                <EqualsIcon aria-hidden="true" /> {t('plan.split_evenly')}
                            </button>
                        )}
                    </div>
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
                                    onToggle={() => toggle(category.id)}
                                    onPercent={(value) => setPercent(category.id, value)}
                                    onFocusRange={setFocusId}
                                />
                            );
                        })}
                    </ul>

                    {errors.length > 0 && (
                        <ul role="alert" className="mt-4 grid gap-1 border border-warn p-4 text-sm text-warn">
                            {errors.map(([key, message]) => (
                                <li key={key}>{message}</li>
                            ))}
                        </ul>
                    )}
                    <Disclaimer className="mt-4" />
                    <p className="mt-1 text-[13px] text-ink-3 lg:hidden">{t('plan.not_an_order')}</p>
                </section>
            </div>

            {/* Room for the pinned bottom bar, so the last category is never hidden behind it. */}
            <div className="h-44 lg:hidden" aria-hidden="true" />
        </PortalLayout>
    );
}
