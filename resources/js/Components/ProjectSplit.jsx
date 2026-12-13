import { ArrowLineDownIcon, LockSimpleIcon, MinusIcon, PlusIcon, WarningIcon } from '@phosphor-icons/react';
import { useId, useState } from 'react';
import CategoryIcon from '@/Components/CategoryIcon';
import Elevation from '@/Components/Elevation';
import { sizedImage } from '@/lib/images';
import useT from '@/hooks/useT';
import { formatEur, formatNumber, formatPct } from '@/lib/format';
import { colorFor, patternFor } from '@/lib/patterns';

const stepFor = (budget) => (budget >= 50_000 ? 5_000 : 1_000);

function Thumb({ project }) {
    const [failed, setFailed] = useState(!project.image_url);
    return (
        <span className="block h-14 w-[72px] shrink-0 overflow-hidden border border-line bg-surface-2" aria-hidden="true">
            {failed ? (
                <Elevation project={project} className="size-full [&>svg]:size-full" />
            ) : (
                <img src={sizedImage(project.image_url, 160)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-cover" />
            )}
        </span>
    );
}

/**
 * Whole euros, grouped while reading; while typing, the raw digits. Every keystroke updates the plan (so Send is
 * ready at once); the floor of money already in use is applied on blur or Enter.
 */
function AmountInput({ id, value, onCommit, onFocus, onBlur, describedBy, label }) {
    const { locale } = useT();
    const [text, setText] = useState(null); // null = not editing
    const commit = () => {
        if (text !== null) onCommit(Number(text.replace(/\D/g, '')) || 0, true);
        setText(null);
    };

    return (
        <span className="flex min-w-0 flex-1 items-baseline gap-1.5 border-b-2 border-ink px-1 focus-within:border-accent">
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <input
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={text ?? (value ? formatNumber(value, locale) : '')}
                placeholder="0"
                aria-describedby={describedBy}
                onFocus={(e) => {
                    setText(value ? String(value) : '');
                    onFocus?.(e);
                }}
                onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
                    setText(digits);
                    onCommit(Number(digits) || 0, false);
                }}
                onBlur={() => {
                    commit();
                    onBlur?.();
                }}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className="figure h-11 w-full min-w-0 bg-transparent text-right text-2xl text-ink outline-none placeholder:text-ink-3"
            />
            <span className="text-lg font-bold text-ink-2" aria-hidden="true">
                €
            </span>
        </span>
    );
}

function ProjectRow({ project, amount, locked, remaining, step, onAmount, onRest, onFocusPart }) {
    const { t, locale, pick } = useT();
    const id = useId();
    const inUse = project.funds_in_use;

    return (
        <li className="border-t border-line py-4 first:border-t-0">
            <div className="flex gap-3">
                <Thumb project={project} />
                <div className="min-w-0">
                    <p className="leading-snug font-bold [overflow-wrap:anywhere] text-ink">{project.name}</p>
                    <p className="mt-0.5 text-sm text-ink-2 lg:text-sm">
                        {pick(project, 'location')} · {t('plan.project_target')} {formatPct(project.target_return)}
                    </p>
                    <p className="mt-1.5">
                        <span className={`tag ${inUse ? 'tag--actual' : 'tag--target'}`}>{inUse ? t('plan.project_in_use', { n: project.progress }) : t('plan.project_open')}</span>
                    </p>
                </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onAmount(amount - step)}
                    disabled={amount <= locked}
                    className="grid size-11 shrink-0 place-items-center border border-line-2 transition-colors hover:bg-surface-2 disabled:opacity-35"
                    aria-label={t('plan.amount_decrease', { name: project.name, step: formatEur(step, locale) })}
                >
                    <MinusIcon aria-hidden="true" />
                </button>
                <AmountInput
                    id={`${id}-amt`}
                    value={amount}
                    label={t('plan.amount_for', { name: project.name })}
                    describedBy={locked ? `${id}-lock` : undefined}
                    onCommit={onAmount}
                    onFocus={() => onFocusPart(project.id)}
                    onBlur={() => onFocusPart(null)}
                />
                <button
                    type="button"
                    onClick={() => onAmount(amount + step)}
                    className="grid size-11 shrink-0 place-items-center border border-line-2 transition-colors hover:bg-surface-2"
                    aria-label={t('plan.amount_increase', { name: project.name, step: formatEur(step, locale) })}
                >
                    <PlusIcon aria-hidden="true" />
                </button>
                {/* Always there (off when nothing is left), so the amount field keeps its width while typing. */}
                <button type="button" onClick={onRest} disabled={remaining <= 0} className="btn-quiet min-h-11 shrink-0 px-2.5 text-sm disabled:opacity-35" title={t('plan.fill_rest')}>
                    <ArrowLineDownIcon aria-hidden="true" />
                    <span className="sr-only min-[380px]:not-sr-only">{t('plan.rest')}</span>
                </button>
            </div>

            {inUse && (
                <div className={`reveal ${amount > locked ? 'is-open' : ''}`} inert={amount <= locked}>
                    <div>
                        <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-ink lg:text-sm">
                            <WarningIcon className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                            {t('plan.will_lock', { n: formatEur(Math.max(0, amount - locked), locale) })}
                        </p>
                    </div>
                </div>
            )}
            {locked > 0 && (
                <p id={`${id}-lock`} className="mt-2 flex items-start gap-1.5 text-sm text-ink-2 lg:text-sm">
                    <LockSimpleIcon className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                        <b className="font-bold text-ink">{t('plan.locked_title', { amount: formatEur(locked, locale) })}</b> {t('plan.locked_short')}
                    </span>
                </p>
            )}
        </li>
    );
}

/** Step two: one section per chosen category, splitting its euros over the projects that are not completed. */
export default function ProjectSplit({ category, percent, info, amounts, locked, onAmount, onRest, onFocusPart }) {
    const { t, locale, pick } = useT();
    const step = stepFor(info.budget);
    const share = info.budget > 0 ? Math.min(100, (info.assigned / info.budget) * 100) : 0;

    return (
        <section aria-labelledby={`split-${category.id}-h`} className={`border-t-2 border-ink pt-4 pb-2 ${colorFor(category)}`} id={`split-${category.id}`}>
            <div className="flex items-start gap-3">
                <span className={`tint grid size-10 shrink-0 place-items-center border border-line-2 ${patternFor(category)}`} aria-hidden="true">
                    <span className="bg-bg p-[3px] text-lg leading-none">
                        <CategoryIcon name={category.icon} />
                    </span>
                </span>
                <div className="min-w-0 flex-1">
                    <h3 id={`split-${category.id}-h`} className="text-xl leading-snug font-bold">
                        {pick(category, 'name')}
                    </h3>
                    <p className="text-sm text-ink-2">
                        <span className="mono text-ink">{percent}%</span> · <span className="mono text-ink">{formatEur(info.budget, locale)}</span>
                    </p>
                </div>
            </div>

            <div className="mt-3 line-progress is-cat" data-tone={info.over ? 'over' : undefined} aria-hidden="true">
                <span style={{ width: `${share}%` }} />
            </div>
            {/* Two lines reserved: the longer "over budget" message must not push the projects down while typing. */}
            <p className={`mt-1.5 min-h-[2lh] text-sm ${info.over ? 'font-semibold text-warn' : 'text-ink-2'}`} aria-live="polite">
                {info.over
                    ? t('plan.split_over', { n: formatEur(info.assigned - info.budget, locale) })
                    : t('plan.split_status', { assigned: formatEur(info.assigned, locale), rest: formatEur(info.remaining, locale) })}
            </p>

            {info.projects.length === 0 ? (
                <p className="mt-3 border border-dashed border-line-2 p-3 text-sm text-ink-2">{t('plan.no_open_projects')}</p>
            ) : (
                <ul className="mt-1">
                    {info.projects.map((p) => (
                        <ProjectRow
                            key={p.id}
                            project={{ ...p, category }}
                            amount={amounts[p.id] ?? 0}
                            locked={locked[p.id] ?? 0}
                            remaining={info.remaining}
                            step={step}
                            onAmount={(v, clamp) => onAmount(p.id, v, clamp)}
                            onRest={() => onRest(p.id)}
                            onFocusPart={onFocusPart}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}
