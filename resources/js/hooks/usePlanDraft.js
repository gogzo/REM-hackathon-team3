import { useForm } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';
import { DRAFT_EVENT, DRAFT_KEY } from '@/Components/AssistantPanel';
import { amount, computePlan } from '@/lib/plan';

export const NEW_CATEGORY_PERCENT = 10;

/**
 * Local draft of the investor's plan, the live calculation and the save request.
 * Step one: categories and percents. Step two: euros per project inside each category.
 * The capital is set by REM and only read here. Money REM already uses in a project (`plan.locked`)
 * can grow but never shrink, and its category can never drop below it.
 */
export default function usePlanDraft(plan, categories, projects, capital) {
    // Only categories REM still offers: one switched off since the plan was sent drops out of the draft.
    const activeIds = new Set(categories.map((c) => c.id));

    // REM can move a project whose money is already in use into a category this plan does not have. That money
    // cannot leave the project, so its category joins the plan with the share the money needs (and stays on);
    // the investor then evens the plan out to 100% and sends it again.
    const planned = new Set((plan?.allocations ?? []).map((a) => a.category_id));
    const moved = Object.keys(plan?.locked ?? {})
        .map((id) => projects.find((p) => p.id === Number(id)))
        .filter((p) => p && activeIds.has(p.category_id) && !planned.has(p.category_id));
    const neededPercent = (categoryId) => {
        const sum = Object.entries(plan?.locked ?? {}).reduce((s, [id, a]) => (projects.find((p) => p.id === Number(id))?.category_id === categoryId ? s + a : s), 0);
        return capital ? Math.max(1, Math.min(100, Math.ceil((sum * 100) / capital))) : 1;
    };

    const form = useForm({
        allocations: {
            ...Object.fromEntries((plan?.allocations ?? []).filter((a) => activeIds.has(a.category_id)).map((a) => [a.category_id, a.percent])),
            ...Object.fromEntries(moved.map((p) => [p.category_id, neededPercent(p.category_id)])),
        },
        projects: Object.fromEntries(
            (plan?.projects ?? []).filter((p) => p.status === 'active').map((p) => [p.project_id, p.amount]),
        ),
    });

    // REM Помошник can pre-fill the form (prepare_plan_draft). It only fills it in: nothing is sent until the
    // investor presses "Send the plan". Categories REM no longer offers are left out, as above.
    useEffect(() => {
        const apply = () => {
            let draft;
            try {
                draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null');
            } catch {
                draft = null;
            }
            sessionStorage.removeItem(DRAFT_KEY);
            if (!draft) return;
            form.setData({
                allocations: Object.fromEntries((draft.allocations ?? []).filter((a) => activeIds.has(a.category_id)).map((a) => [a.category_id, a.percent])),
                projects: Object.fromEntries((draft.projects ?? []).filter((p) => p.amount > 0).map((p) => [p.project_id, p.amount])),
            });
        };
        apply();
        window.addEventListener(DRAFT_EVENT, apply);
        return () => window.removeEventListener(DRAFT_EVENT, apply);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per page; `form` and the categories are stable for it
    }, []);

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

    /** `clamp = false` while the investor is still typing; the minimum is applied when they leave the field. */
    const setPercent = (id, value, clamp = true) => {
        const typed = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
        form.setData('allocations', { ...allocations, [id]: clamp ? Math.max(minPercent(id), typed) : typed });
    };

    const setAmount = (projectId, value, clamp = true) => {
        const floor = clamp ? (locked[projectId] ?? 0) : 0;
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

    /**
     * One tap to reach 100% with the categories already chosen. Categories with money in use first get their
     * minimum; the rest is shared evenly, in whole percents (the first ones take the remainder).
     */
    const spreadEvenly = () => {
        const ids = Object.keys(allocations).map(Number);
        const mins = Object.fromEntries(ids.map((id) => [id, minPercent(id)]));
        if (ids.reduce((s, id) => s + mins[id], 0) > 100) return;
        let fixed = [];
        for (;;) {
            const free = ids.filter((id) => !fixed.includes(id));
            const share = (100 - fixed.reduce((s, id) => s + mins[id], 0)) / free.length;
            const raise = free.filter((id) => mins[id] > share);
            if (!raise.length) break;
            fixed = [...fixed, ...raise];
        }
        const free = ids.filter((id) => !fixed.includes(id));
        const pool = 100 - fixed.reduce((s, id) => s + mins[id], 0);
        const base = free.length ? Math.floor(pool / free.length) : 0;
        let rest = pool - base * free.length;
        const next = {};
        for (const id of ids) {
            if (fixed.includes(id)) next[id] = mins[id];
            else next[id] = base + (rest-- > 0 ? 1 : 0);
        }
        form.setData('allocations', next);
    };

    const overBudget = Object.entries(byCategory).filter(([id, info]) => id in allocations && info.over).map(([id]) => Number(id));
    const stepOneDone = calc.totalPercent === 100 && (capital ?? 0) >= 1000;
    // REM changed the capital after the plan was sent: the euro amounts changed, so the plan should be sent again.
    const capitalChanged = !!plan && !!capital && plan.capital !== capital;
    // Either change means the sent plan no longer matches what REM holds, so it has to be sent again.
    const needsResend = capitalChanged || moved.length > 0;
    const canSubmit = stepOneDone && overBudget.length === 0 && !form.processing;
    const inProjects = Object.entries(amounts).reduce((s, [id, a]) => (projectsById[id] && projectsById[id].category_id in allocations ? s + a : s), 0);

    const submit = (options = {}) => {
        form.transform((data) => ({
            // A ticked category left at 0% adds nothing; it is not sent.
            allocations: Object.entries(data.allocations)
                .filter(([id, percent]) => percent > 0 && activeIds.has(Number(id)))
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
        capitalChanged,
        moved,
        needsResend,
        canSubmit,
        submit,
    };
}
