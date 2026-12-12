import useT from '@/hooks/useT';

/** The plan's two steps. Step two opens once step one adds up to 100%. */
export default function PlanSteps({ step, onStep, canProjects }) {
    const { t } = useT();
    const steps = [
        { key: 'categories', n: 1, label: t('plan.step.categories'), enabled: true },
        { key: 'projects', n: 2, label: t('plan.step.projects'), enabled: canProjects },
    ];

    return (
        <nav aria-label={t('plan.steps')} className="mb-6">
            <ol className="grid grid-cols-2 border-b border-line">
                {steps.map((s) => {
                    const active = s.key === step;
                    return (
                        <li key={s.key}>
                            <button
                                type="button"
                                onClick={() => onStep(s.key)}
                                disabled={!s.enabled}
                                aria-current={active ? 'step' : undefined}
                                className={`-mb-px flex min-h-12 w-full items-center gap-2.5 border-b-[3px] text-left text-base transition-colors disabled:cursor-not-allowed ${active ? 'border-accent font-bold text-ink' : 'border-transparent font-medium text-ink-3 enabled:hover:text-ink'}`}
                            >
                                <span className={`grid size-7 shrink-0 place-items-center text-sm font-bold ${active ? 'bg-cta text-on-cta' : 'border border-line-2'}`} aria-hidden="true">
                                    {s.n}
                                </span>
                                {s.label}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
