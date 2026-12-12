import { Link, router } from '@inertiajs/react';
import {
    ArrowRightIcon,
    BlueprintIcon,
    BuildingsIcon,
    CheckCircleIcon,
    KeyIcon,
    NewspaperIcon,
    PaperPlaneTiltIcon,
    SquaresFourIcon,
    UserCircleIcon,
} from '@phosphor-icons/react';
import { useState } from 'react';
import Pagination from '@/Components/Pagination';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatDate, formatDayMonth, formatEur, formatPct, localeTag } from '@/lib/format';
import { patternFor } from '@/lib/patterns';

/** Icon per kind of record; the action's verb (created, deleted...) is in its label. */
const ICONS = {
    'plan.submitted': PaperPlaneTiltIcon,
    'plan.reviewed': CheckCircleIcon,
    'profile.password_changed': KeyIcon,
    investor: UserCircleIcon,
    profile: UserCircleIcon,
    project: BuildingsIcon,
    project_update: NewspaperIcon,
    category: SquaresFourIcon,
    plan: BlueprintIcon,
};
const iconFor = (action) => ICONS[action] ?? ICONS[action.split('.')[0]] ?? BlueprintIcon;

const MONEY = ['capital', 'invested', 'target_value', 'amount'];
const RETURNS = ['target_return', 'actual_return', 'historical_return'];
const PERCENT = ['percent', 'progress'];
const DATES = ['completed_at', 'published_at', 'submitted_at', 'reviewed_at'];
const LONG = ['description_mk', 'description_en', 'body_mk', 'body_en', 'admin_note'];
const HIDDEN = ['reviewed_by'];

const isDiff = (changes) => {
    const values = Object.values(changes ?? {});
    return values.length > 0 && values.every((v) => v && typeof v === 'object' && !Array.isArray(v) && 'old' in v && 'new' in v);
};

/** Turns one logged change into readable rows: [{ key, label, old?, value, long? }]. */
function useRows(names) {
    const { t, locale, pick } = useT();

    const label = (key) => {
        for (const k of [`admin.audit.f.${key}`, `admin.field.${key}`]) {
            const text = t(k);
            if (text !== k) return text;
        }
        return key.replaceAll('_', ' ');
    };

    const format = (key, value, action) => {
        if (value === null || value === undefined || value === '') return '—';
        if (key === 'password') return t('admin.audit.password_set');
        if (typeof value === 'boolean' || ((key.startsWith('is_') || key === 'funds_in_use') && (value === 0 || value === 1))) {
            return value ? t('common.yes') : t('common.no');
        }
        if (MONEY.includes(key)) return formatEur(value, locale);
        if (RETURNS.includes(key)) return formatPct(value);
        if (PERCENT.includes(key)) return `${value}%`;
        if (DATES.includes(key)) return formatDate(value, locale);
        if (key === 'locale') return String(value).toUpperCase();
        if (key === 'status') return t(action.startsWith('plan') ? `plan.status.${value}` : `projects.status.${value}`);
        if (key === 'category_id') return pick(names.categories[value], 'name') || `#${value}`;
        if (key === 'project_id') return names.projects[value] ?? `#${value}`;
        // Nested values (none today, but never show raw JSON): "a: 1, b: 2" or a comma list.
        if (Array.isArray(value)) return value.map((v) => (typeof v === 'object' && v ? Object.values(v).join(' ') : String(v))).join(', ');
        if (typeof value === 'object') return Object.entries(value).map(([k, v]) => `${label(k)}: ${format(k, v, action)}`).join(', ');
        return String(value);
    };

    return (action, changes) => {
        if (!changes) return [];
        const entries = Object.entries(changes).filter(([key]) => !HIDDEN.includes(key));
        if (isDiff(changes)) {
            return entries.map(([key, v]) => ({ key, label: label(key), old: format(key, v.old, action), value: format(key, v.new, action), long: LONG.includes(key) }));
        }
        return entries
            .filter(([key]) => !['allocations', 'projects'].includes(key))
            .map(([key, v]) => ({ key, label: label(key), value: format(key, v, action), long: LONG.includes(key) }));
    };
}

/** A sent plan: capital, the categories with their colour and percent, and the projects with their amount. */
function PlanChanges({ changes, names }) {
    const { t, locale, pick } = useT();
    const allocations = changes.allocations ?? [];
    const projects = changes.projects ?? [];

    return (
        <div className="mt-3 grid gap-3">
            {changes.capital !== undefined && (
                <p className="text-base">
                    <span className="text-ink-2">{t('admin.audit.f.capital')}:</span> <b className="font-bold tabular-nums">{formatEur(changes.capital, locale)}</b>
                </p>
            )}
            {allocations.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {allocations.map((a) => {
                        const category = names.categories[a.category_id];
                        return (
                            <li key={a.category_id} className="inline-flex items-center gap-2 border border-line-2 px-2.5 py-1 text-sm">
                                <span className={`swatch ${patternFor(category ?? { id: a.category_id })}`} aria-hidden="true" />
                                {pick(category, 'name') || `#${a.category_id}`}
                                <b className="font-bold tabular-nums">{a.percent}%</b>
                            </li>
                        );
                    })}
                </ul>
            )}
            {changes.projects !== undefined &&
                (projects.length === 0 ? (
                    <p className="text-sm text-ink-2">{t('admin.audit.no_projects')}</p>
                ) : (
                    <ul className="grid max-w-md gap-1 border-l-2 border-line-2 pl-3">
                        {projects.map((p) => (
                            <li key={p.project_id} className="flex flex-wrap justify-between gap-x-4 text-sm">
                                <span>{names.projects[p.project_id] ?? `#${p.project_id}`}</span>
                                <b className="font-bold tabular-nums">{formatEur(p.amount, locale)}</b>
                            </li>
                        ))}
                    </ul>
                ))}
        </div>
    );
}

function Rows({ rows }) {
    const { t } = useT();
    const [open, setOpen] = useState(false);
    if (rows.length === 0) return null;
    const visible = open ? rows : rows.slice(0, 5);

    return (
        <>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
                {visible.map((r) => (
                    <div key={r.key} className="contents">
                        <dt className="text-ink-2">{r.label}</dt>
                        <dd className={`-mt-1.5 mb-1 min-w-0 sm:m-0 ${r.long ? 'line-clamp-3' : ''} [overflow-wrap:anywhere]`}>
                            {r.old !== undefined && (
                                <>
                                    <s className="text-ink-3 decoration-ink-3">{r.old}</s>
                                    <ArrowRightIcon className="mx-1.5 inline align-[-2px] text-ink-3" aria-label={t('admin.audit.to')} />
                                </>
                            )}
                            <b className="font-semibold">{r.value}</b>
                        </dd>
                    </div>
                ))}
            </dl>
            {rows.length > 5 && (
                <button type="button" onClick={() => setOpen(!open)} className="mt-2 min-h-9 text-sm font-semibold text-accent-ink underline underline-offset-2">
                    {open ? t('admin.audit.less') : t('admin.audit.more', { n: rows.length - 5 })}
                </button>
            )}
        </>
    );
}

export default function AuditLogIndex({ logs, filters, users, actions, names }) {
    const { t, locale } = useT();
    const rowsOf = useRows(names);
    const time = (iso) => new Intl.DateTimeFormat(localeTag(locale), { timeStyle: 'short' }).format(new Date(iso));
    const filter = (key, value) => router.get('/admin/audit-log', Object.fromEntries(Object.entries({ ...filters, [key]: value }).filter(([, v]) => v)), { preserveScroll: true });
    const actionLabel = (a) => {
        const text = t(`admin.audit.a.${a}`);
        return text === `admin.audit.a.${a}` ? a : text;
    };

    // One heading per day: today, yesterday, then the date.
    const dayOf = (iso) => new Date(iso).toDateString();
    const dayLabel = (iso) => {
        const d = new Date(iso);
        const today = new Date();
        const yesterday = new Date(Date.now() - 864e5);
        if (d.toDateString() === today.toDateString()) return t('admin.audit.today');
        if (d.toDateString() === yesterday.toDateString()) return t('admin.audit.yesterday');
        return `${formatDayMonth(iso, locale)} ${d.getFullYear()}`;
    };
    const days = [];
    for (const log of logs.data) {
        const last = days[days.length - 1];
        if (last && last.key === dayOf(log.created_at)) last.logs.push(log);
        else days.push({ key: dayOf(log.created_at), label: dayLabel(log.created_at), logs: [log] });
    }

    return (
        <AdminLayout title={t('admin.nav.audit')}>
            <div className="mb-6 flex flex-wrap gap-3">
                <label className="flex items-center gap-2 text-sm">
                    <span className="text-ink-2">{t('admin.audit.user')}</span>
                    <select className="input w-auto" value={filters.user} onChange={(e) => filter('user', e.target.value)}>
                        <option value="">{t('admin.all')}</option>
                        {users.map((u) => (
                            <option key={u.id} value={u.id}>
                                {u.name}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <span className="text-ink-2">{t('admin.audit.action')}</span>
                    <select className="input w-auto" value={filters.action} onChange={(e) => filter('action', e.target.value)}>
                        <option value="">{t('admin.all')}</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>
                                {actionLabel(a)}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {logs.data.length === 0 ? (
                <p className="border border-line bg-surface px-4 py-10 text-center text-base text-ink-2">{t('admin.audit.empty')}</p>
            ) : (
                <div className="grid gap-8">
                    {days.map((day) => (
                        <section key={day.key} aria-label={day.label}>
                            <h2 className="mb-1 text-lg font-bold">{day.label}</h2>
                            <ol className="border border-line bg-surface">
                                {day.logs.map((log) => {
                                    const Icon = iconFor(log.action);
                                    const deleted = log.action.endsWith('.deleted') || log.action.endsWith('.disabled');
                                    return (
                                        <li key={log.id} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 border-t border-line px-4 py-4 first:border-t-0">
                                            <span className={`grid size-10 place-items-center bg-surface-2 text-xl ${deleted ? 'text-warn' : 'text-ink'}`} aria-hidden="true">
                                                <Icon weight="regular" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                                    <p className="text-base">
                                                        <b className={`font-bold ${deleted ? 'text-warn' : ''}`}>{actionLabel(log.action)}</b>
                                                        {log.subject?.label && (
                                                            <>
                                                                <span className="text-ink-3"> · </span>
                                                                {log.subject.url ? (
                                                                    <Link href={log.subject.url} className="font-medium underline decoration-line-2 underline-offset-4 hover:decoration-ink">
                                                                        {log.subject.label}
                                                                    </Link>
                                                                ) : (
                                                                    <span className="font-medium">{log.subject.label}</span>
                                                                )}
                                                            </>
                                                        )}
                                                    </p>
                                                    <time dateTime={log.created_at} className="text-sm text-ink-2 tabular-nums">
                                                        {time(log.created_at)}
                                                    </time>
                                                </div>
                                                <p className="mt-0.5 text-sm text-ink-2">
                                                    {log.user ? log.user.name : t('admin.audit.system')}
                                                    {log.ip && <span className="text-ink-3"> · {log.ip}</span>}
                                                </p>
                                                {log.action === 'plan.submitted' && log.changes ? (
                                                    <PlanChanges changes={log.changes} names={names} />
                                                ) : (
                                                    <Rows rows={rowsOf(log.action, log.changes)} />
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </section>
                    ))}
                </div>
            )}
            <Pagination meta={logs.meta} links={logs.links} />
        </AdminLayout>
    );
}
