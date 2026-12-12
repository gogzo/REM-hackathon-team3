import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';
import { computePlan, splitEvenly } from '@/lib/plan';

export const NEW_CATEGORY_PERCENT = 10;
const DEFAULT_CAPITAL = 100000;

/** Local draft of the investor's plan, the live calculation and the save request. */
export default function usePlanDraft(plan, categories) {
    const form = useForm({
        capital: plan?.capital ?? DEFAULT_CAPITAL,
        allocations: Object.fromEntries((plan?.allocations ?? []).map((a) => [a.category_id, a.percent])),
    });

    const { capital, allocations } = form.data;
    const calc = useMemo(() => computePlan(capital, allocations, categories), [capital, allocations, categories]);

    const toggle = (id) => {
        const next = { ...allocations };
        if (id in next) delete next[id];
        else next[id] = NEW_CATEGORY_PERCENT;
        form.setData('allocations', next);
    };

    const setPercent = (id, value) => {
        const percent = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
        form.setData('allocations', { ...allocations, [id]: percent });
    };

    const setCapital = (value) => form.setData('capital', value);

    // One tap to reach 100% with the categories already chosen.
    const spreadEvenly = () => form.setData('allocations', splitEvenly(Object.keys(allocations)));

    const canSubmit = calc.totalPercent === 100 && capital >= 1000 && !form.processing;

    const submit = (options = {}) => {
        form.transform((data) => ({
            capital: data.capital,
            // A ticked category left at 0% adds nothing; it is not sent.
            allocations: Object.entries(data.allocations)
                .filter(([, percent]) => percent > 0)
                .map(([id, percent]) => ({ category_id: Number(id), percent })),
        }));
        form.put('/portal/plan', { preserveScroll: true, ...options });
    };

    return { form, capital, allocations, calc, toggle, setPercent, setCapital, spreadEvenly, canSubmit, submit };
}
