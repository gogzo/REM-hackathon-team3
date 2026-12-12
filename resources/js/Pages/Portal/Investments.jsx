import { CheckCircle2, Scale } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AllocationCard from '@/Components/AllocationCard';
import CapitalInput from '@/Components/CapitalInput';
import Card from '@/Components/Card';
import Disclaimer from '@/Components/Disclaimer';
import MobilePlanBar from '@/Components/MobilePlanBar';
import PlanStatusChip from '@/Components/PlanStatusChip';
import PlanSummary from '@/Components/PlanSummary';
import usePlanDraft from '@/hooks/usePlanDraft';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { amount } from '@/lib/plan';

export default function Investments({ categories, plan }) {
    const { t } = useT();
    const draft = usePlanDraft(plan, categories);
    const { form, calc } = draft;
    const [sent, setSent] = useState(false);
    const sentRef = useRef(null);

    // On a phone the confirm button is at the bottom; bring the confirmation into view.
    useEffect(() => {
        if (sent) sentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [sent]);

    const submit = () => {
        setSent(false);
        draft.submit({ onSuccess: () => setSent(true) });
    };
    const errors = Object.entries(form.errors).filter(([key]) => key !== 'capital');

    return (
        <PortalLayout title={t('plan.page_title')}>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                <div className="space-y-5">
                    <Card>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <h2 className="font-display text-2xl font-semibold">{t('plan.card_title')}</h2>
                            <PlanStatusChip plan={plan} />
                        </div>
                        <p className="mt-1 hidden text-sm text-navy-600 lg:block">{t('plan.subtitle')}</p>
                        <div className="mt-5">
                            <CapitalInput value={draft.capital} onChange={draft.setCapital} error={form.errors.capital} />
                        </div>
                    </Card>

                    {sent && (
                        <div ref={sentRef} role="status" className="flex gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-600/5 p-4 text-sm text-emerald-700">
                            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
                            <p>{t('plan.sent')}</p>
                        </div>
                    )}

                    <fieldset className="space-y-3">
                        <legend className="sr-only">{t('plan.choose_sectors')}</legend>
                        <div className="flex items-end justify-between gap-3">
                            <div>
                                <p className="label-caps" aria-hidden="true">{t('plan.choose_sectors')}</p>
                                <p className="mt-1 text-sm text-navy-600">{t('plan.sectors_hint')}</p>
                            </div>
                            {Object.keys(draft.allocations).length >= 2 && calc.totalPercent !== 100 && (
                                <button type="button" onClick={draft.spreadEvenly} className="btn-secondary min-h-10 shrink-0 px-3 text-xs">
                                    <Scale className="size-4" aria-hidden="true" /> {t('plan.split_evenly')}
                                </button>
                            )}
                        </div>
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
                                    onToggle={() => draft.toggle(category.id)}
                                    onPercent={(value) => draft.setPercent(category.id, value)}
                                />
                            );
                        })}
                    </fieldset>

                    {errors.length > 0 && (
                        <ul role="alert" className="space-y-1 rounded-2xl border border-loss-600/30 bg-loss-600/5 p-4 text-sm text-loss-600">
                            {errors.map(([key, message]) => (
                                <li key={key}>{message}</li>
                            ))}
                        </ul>
                    )}
                    <Disclaimer />
                </div>

                <aside className="lg:sticky lg:top-8">
                    <PlanSummary calc={calc} capital={draft.capital} canSubmit={draft.canSubmit} processing={form.processing} onSubmit={submit} />
                </aside>
            </div>

            {/* Room for the pinned bar, so the last card is not hidden behind it. */}
            <div className="h-20 lg:hidden" aria-hidden="true" />
            <MobilePlanBar calc={calc} canSubmit={draft.canSubmit} processing={form.processing} onSubmit={submit} />
        </PortalLayout>
    );
}
