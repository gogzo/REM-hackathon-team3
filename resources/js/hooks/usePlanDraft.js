import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';
import { amount, computePlan, splitEvenly } from '@/lib/plan';

export const NEW_CATEGORY_PERCENT = 10;

/**
 * Local draft of the investor's plan, the live calculation and the save request.
 * Step one: categories and percents. Step two: euros per project inside each category.
 * The capital is set by REM and only read here. Money REM already uses in a project (`plan.locked`)
 * can grow but never shrink, and its category can never drop below it.
 */
export default function usePlanDraft(plan, categories, projects, capital) {
    const form = useForm({
        allocations: Object.fromEntries((plan?.allocations ?? []).map((a) => [a.category_id, a.percent])),
        projects: Object.fromEntries(
            (plan?.projects ?? []).filter((p) => p.status === 'active').map((p) => [p.project_id, p.amount]),
        ),
    });

    const { allocations } = form.data;
    const amounts = form.data.projects;
    const locked = useMemo(() => plan?.locked ?? {}, [plan]);
    const calc = useMemo(() => computePlan(capital ?? 0, allocations, categories), [capital, allocations, categories]);

    const projectsById = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p])), [projects]);

    /** Per category: open projects, its euro amount, what step two assigned, and what is locked. */
    const byCategory = useMemo(() => {
        const out = {};
        for (const c of categories) {
            const list = projects.filter((p) => p.category_id === c.id);
            const budget = amount(capital ?? 0, allocations[c.id] ?? 0);
            const assigned = list.reduce((s, p) => s + (amounts[p.id] ?? 0), 0);
            const lockedSum = list.reduce((s, p) => s + (locked[p.id] ?? 0), 0);
            out[c.id] = { projects: list, budget, assigned, remaining: budget - assigned, over: assigned > budget, locked: lockedSum };
        }
        return out;
    }, [categories, projects, allocations, amounts, locked, capital]);

    /** The lowest percent a category may have: enough to cover the money already in use. */
    const minPercent = (id) => {
        const sum = byCategory[id]?.locked ?? 0;
        return sum > 0 && capital ? Math.min(100, Math.ceil((sum * 100) / capital)) : 0;
    };

    const toggle = (id) => {
        const next = { ...allocations };
        if (id in next) {
            if ((byCategory[id]?.locked ?? 0) > 0) return; // money in use keeps the category in the plan
            delete next[id];
            // Leaving a category also clears what step two put into its projects.
            const nextAmounts = { ...amounts };
            for (const p of byCategory[id]?.projects ?? []) delete nextAmounts[p.id];
            form.setData({ allocations: next, projects: nextAmounts });
            return;
        }
        next[id] = Math.max(NEW_CATEGORY_PERCENT, minPercent(id));
        form.setData('allocations', next);
    };

    const setPercent = (id, value) => {
        const percent = Math.max(minPercent(id), Math.min(100, Math.round(Number(value) || 0)));
        form.setData('allocations', { ...allocations, [id]: percent });
    };

    const setAmount = (projectId, value) => {
        const floor = locked[projectId] ?? 0;
        const next = Math.max(floor, Math.min(100_000_000, Math.round(Number(value) || 0)));
        const copy = { ...amounts };
        if (next > 0) copy[projectId] = next;
        else delete copy[projectId];
        form.setData('projects', copy);
    };

    /** Put what is left of the category into this project. */
    const fillRest = (projectId) => {
        const p = projectsById[projectId];
        const info = p && byCategory[p.category_id];
        if (!info) return;
        setAmount(projectId, (amounts[projectId] ?? 0) + Math.max(0, info.remaining));
    };

    // One tap to reach 100% with the categories already chosen (never below what is locked).
    const spreadEvenly = () => {
        const even = splitEvenly(Object.keys(allocations));
        const mins = Object.fromEntries(Object.keys(even).map((id) => [id, minPercent(Number(id))]));
        const ok = Object.entries(even).every(([id, p]) => p >= mins[id]);
        form.setData('allocations', ok ? even : allocations);
    };

    const overBudget = Object.entries(byCategory).filter(([id, info]) => id in allocations && info.over).map(([id]) => Number(id));
    const stepOneDone = calc.totalPercent === 100 && (capital ?? 0) >= 1000;
    const canSubmit = stepOneDone && overBudget.length === 0 && !form.processing;
    const inProjects = Object.entries(amounts).reduce((s, [id, a]) => (projectsById[id] && projectsById[id].category_id in allocations ? s + a : s), 0);

    const submit = (options = {}) => {
        form.transform((data) => ({
            // A ticked category left at 0% adds nothing; it is not sent.
            allocations: Object.entries(data.allocations)
                .filter(([, percent]) => percent > 0)
                .map(([id, percent]) => ({ category_id: Number(id), percent })),
            projects: Object.entries(data.projects)
                .filter(([id, value]) => value > 0 && projectsById[id] && projectsById[id].category_id in data.allocations)
                .map(([id, value]) => ({ project_id: Number(id), amount: value })),
        }));
        form.put('/portal/plan', { preserveScroll: true, ...options });
    };

    return {
        form,
        capital,
        allocations,
        amounts,
        locked,
        calc,
        byCategory,
        minPercent,
        toggle,
        setPercent,
        setAmount,
        fillRest,
        spreadEvenly,
        overBudget,
        inProjects,
        stepOneDone,
        canSubmit,
        submit,
    };
}
