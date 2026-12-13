import { ArrowSquareOutIcon, ArrowsClockwiseIcon, ChatCircleTextIcon, PaperPlaneRightIcon, SealCheckIcon, XIcon } from '@phosphor-icons/react';
import { Link, router, usePage } from '@inertiajs/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import useT from '@/hooks/useT';

export const DRAFT_KEY = 'rem.assistant.draft';
export const DRAFT_EVENT = 'rem:assistant-draft';

/** The page the investor is on, in the words the server accepts. */
function currentPage(url) {
    const path = url.split('?')[0].replace(/\/+$/, '');
    if (path === '/portal' || path === '') return 'dashboard';
    const project = path.match(/^\/portal\/projects\/(\d+)$/);
    if (project) return `project:${project[1]}`;
    const page = path.match(/^\/portal\/(plan|projects|analytics|profile)$/);
    return page ? page[1] : null;
}

function xsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

async function call(method, body) {
    const response = await fetch('/portal/assistant', {
        method,
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-XSRF-TOKEN': xsrfToken(), 'X-Requested-With': 'XMLHttpRequest' },
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
}

/** **bold** inside a line. */
function inline(text) {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
    );
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

/** The assistant writes short paragraphs, "- " lists and now and then a small "| a | b |" table. */
function Rich({ text }) {
    const blocks = [];
    let list = null;
    let table = null;
    for (const line of text.split('\n')) {
        const row = /^\s*\|.*\|\s*$/.test(line);
        if (row) {
            list = null;
            if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) continue; // the |---|---| line under the header
            if (!table) blocks.push((table = { table: [] }));
            table.table.push(cells(line));
            continue;
        }
        table = null;
        const item = line.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
        if (item) {
            if (!list) blocks.push((list = { list: [] }));
            list.list.push(item[1]);
        } else {
            list = null;
            if (line.trim()) blocks.push({ p: line.replace(/^#+\s*/, '') });
        }
    }
    return blocks.map((b, i) =>
        b.table ? (
            <div key={i} className="my-2 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr>
                            {b.table[0].map((c, j) => (
                                <th key={j} className="border-b border-line-2 px-2 py-1.5 text-left font-semibold text-ink-2">
                                    {inline(c)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {b.table.slice(1).map((r, j) => (
                            <tr key={j}>
                                {r.map((c, k) => (
                                    <td key={k} className="border-b border-line px-2 py-1.5 align-top">
                                        {inline(c)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ) : b.list ? (
            <ul key={i} className="my-1.5 grid gap-1 pl-4">
                {b.list.map((li, j) => (
                    <li key={j} className="list-disc">
                        {inline(li)}
                    </li>
                ))}
            </ul>
        ) : (
            <p key={i} className="my-1.5 first:mt-0 last:mb-0">
                {inline(b.p)}
            </p>
        ),
    );
}

function Action({ action, t, onNavigate }) {
    if (action.type === 'draft') {
        return (
            <p className="mt-2 flex items-start gap-2 border border-line-2 bg-surface-2 px-3 py-2 text-sm text-ink-2">
                <SealCheckIcon className="mt-0.5 shrink-0 text-pos" aria-hidden="true" />
                {t('assistant.draft_applied')}
            </p>
        );
    }
    if (action.type === 'link') {
        const label = action.project_id ? t('assistant.open_project') : t('assistant.open_page', { page: t(`nav.${action.page === 'plan' ? 'investments' : action.page === 'dashboard' ? 'home' : action.page}`) });
        return (
            <Link href={action.href} onClick={onNavigate} className="btn-quiet mt-2">
                <ArrowSquareOutIcon aria-hidden="true" />
                {label}
            </Link>
        );
    }
    return null;
}

/**
 * REM Помошник: a chat panel the investor opens from the top bar on any portal page. The model runs on the
 * server; this only sends the new message and shows the answer. A full-screen sheet on phones, a side panel
 * on desktop.
 */
export default function AssistantPanel() {
    const { url, props } = usePage();
    const { t } = useT();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const buttonRef = useRef(null);

    const firstName = props.auth?.user?.first_name ?? '';

    // After a page reload the conversation is still in the server session: show it again on first open.
    const loaded = useRef(false);
    useEffect(() => {
        if (!open || loaded.current) return;
        loaded.current = true;
        call('GET')
            .then(({ ok, data }) => ok && data.messages?.length && setMessages((m) => (m.length ? m : data.messages)))
            .catch(() => {});
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        inputRef.current?.focus();
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, busy]);

    const close = () => {
        setOpen(false);
        buttonRef.current?.focus();
    };

    const applyDraft = (draft) => {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        if (currentPage(url) === 'plan') window.dispatchEvent(new Event(DRAFT_EVENT));
        else router.visit('/portal/plan');
    };

    const send = async (content) => {
        const message = content.trim();
        if (!message || busy) return;
        setText('');
        setMessages((m) => [...m, { role: 'user', text: message }]);
        setBusy(true);
        try {
            const { ok, status, data } = await call('POST', { message, current_page: currentPage(url) });
            if (ok) {
                setMessages((m) => [...m, { role: 'assistant', text: data.reply, actions: data.actions ?? [] }]);
                const draft = (data.actions ?? []).find((a) => a.type === 'draft');
                if (draft) applyDraft(draft);
            } else {
                const error = status === 429 ? t('assistant.too_many') : status === 422 ? Object.values(data.errors ?? {})[0]?.[0] : data.message;
                setMessages((m) => [...m, { role: 'error', text: error || t('assistant.unavailable') }]);
            }
        } catch {
            setMessages((m) => [...m, { role: 'error', text: t('assistant.unavailable') }]);
        } finally {
            setBusy(false);
            inputRef.current?.focus();
        }
    };

    const reset = async () => {
        setMessages([]);
        await call('DELETE').catch(() => {});
        inputRef.current?.focus();
    };

    const suggestions = ['assistant.suggest_status', 'assistant.suggest_whatif', 'assistant.suggest_news'];

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen(true)}
                aria-expanded={open}
                aria-controls="assistant-panel"
                className="flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-ink hover:text-accent"
            >
                <ChatCircleTextIcon className="text-[22px]" aria-hidden="true" />
                <span className="hidden sm:inline">{t('assistant.open')}</span>
                <span className="sr-only sm:hidden">{t('assistant.open')}</span>
            </button>

            {open && (
                <div className="fixed inset-0 z-40 flex justify-end">
                    <button type="button" tabIndex={-1} aria-hidden="true" onClick={close} className="absolute inset-0 hidden bg-ink/30 lg:block" />
                    <section
                        id="assistant-panel"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="assistant-title"
                        className="relative flex h-dvh w-full flex-col bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] lg:w-[440px] lg:border-l lg:border-line"
                    >
                        <header className="flex items-start gap-2 border-b border-line px-5 py-3">
                            <div className="flex-1">
                                <h2 id="assistant-title" className="text-lg font-bold">
                                    {t('assistant.title')}
                                </h2>
                                <p className="text-sm text-ink-3">{t('assistant.subtitle')}</p>
                            </div>
                            {messages.length > 0 && (
                                <button type="button" onClick={reset} disabled={busy} className="grid size-11 place-items-center text-ink-2 hover:text-ink" aria-label={t('assistant.new_chat')} title={t('assistant.new_chat')}>
                                    <ArrowsClockwiseIcon aria-hidden="true" />
                                </button>
                            )}
                            <button type="button" onClick={close} className="grid size-11 place-items-center" aria-label={t('common.close')}>
                                <XIcon aria-hidden="true" />
                            </button>
                        </header>

                        <div ref={listRef} className="flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
                            <div className="text-base text-ink">
                                <p>{t('assistant.hello', { name: firstName })}</p>
                                {messages.length === 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {suggestions.map((key) => (
                                            <button key={key} type="button" onClick={() => send(t(key))} className="btn-quiet">
                                                {t(key)}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <ol className="mt-4 grid gap-4">
                                {messages.map((m, i) => (
                                    <li key={i} className={m.role === 'user' ? 'ml-10 justify-self-end bg-ink px-3.5 py-2.5 text-base text-on-ink' : 'mr-4 text-base text-ink'}>
                                        {m.role === 'user' && <span className="sr-only">{t('assistant.you')}: </span>}
                                        {m.role === 'error' ? <p className="text-warn">{m.text}</p> : m.role === 'user' ? <p className="whitespace-pre-wrap">{m.text}</p> : <Rich text={m.text} />}
                                        {m.actions?.map((a, j) => <Action key={j} action={a} t={t} onNavigate={close} />)}
                                    </li>
                                ))}
                                {busy && <li className="text-sm text-ink-3">{t('assistant.thinking')}</li>}
                            </ol>
                        </div>

                        <form
                            className="border-t border-line px-5 py-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                send(text);
                            }}
                        >
                            <div className="flex items-end gap-2">
                                <label htmlFor="assistant-input" className="sr-only">
                                    {t('assistant.placeholder')}
                                </label>
                                <textarea
                                    id="assistant-input"
                                    ref={inputRef}
                                    rows={1}
                                    maxLength={1000}
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            send(text);
                                        }
                                    }}
                                    placeholder={t('assistant.placeholder')}
                                    className="input max-h-32 resize-none py-3"
                                />
                                <button type="submit" disabled={busy || !text.trim()} className="btn-primary px-4" aria-label={t('assistant.send')}>
                                    <PaperPlaneRightIcon aria-hidden="true" />
                                </button>
                            </div>
                            <p className="mt-2 text-xs text-ink-3">{t('assistant.disclaimer')}</p>
                        </form>
                    </section>
                </div>
            )}
        </>
    );
}
