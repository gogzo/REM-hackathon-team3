import useT from '@/hooks/useT';

/**
 * Admin lists. Phones get one card per row (first column as the title, `actions` at the bottom);
 * from `md` up, a table. columns: [{ key, label, render?(row), align?: 'right', className?, wide? }]
 */
export default function DataTable({ columns, rows, caption, empty }) {
    const { t } = useT();
    const cell = (c, row) => (c.render ? c.render(row) : row[c.key]);
    const [first, ...rest] = columns;
    const actions = rest.find((c) => c.key === 'actions');
    const fields = rest.filter((c) => c.key !== 'actions');

    if (rows.length === 0) {
        return <p className=" border border-line bg-surface px-4 py-10 text-center text-sm text-ink-2">{empty ?? t('admin.empty')}</p>;
    }

    return (
        <>
            <ul className="space-y-3 md:hidden" aria-label={caption}>
                {rows.map((row) => (
                    <li key={row.id} className=" border border-line bg-surface p-4 text-sm">
                        <div className="text-base">{cell(first, row)}</div>
                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                            {fields.map((c) => (
                                <div key={c.key} className={c.wide ? 'col-span-2' : ''}>
                                    <dt className="text-sm text-ink-2">{c.label}</dt>
                                    <dd className="mt-0.5 break-words text-ink">{cell(c, row)}</dd>
                                </div>
                            ))}
                        </dl>
                        {actions && <div className="mt-4 border-t border-line pt-3">{cell(actions, row)}</div>}
                    </li>
                ))}
            </ul>

            {/* relative: keeps sr-only labels inside the scroll box, so they cannot widen the page. */}
            <div className="relative hidden overflow-x-auto border border-line bg-surface md:block" tabIndex={0} role="region" aria-label={caption}>
                <table className="w-full min-w-[640px] text-sm">
                    {caption && <caption className="sr-only">{caption}</caption>}
                    <thead>
                        <tr className="border-b border-line bg-surface-2 text-left text-sm text-ink-2">
                            {columns.map((c) => (
                                <th key={c.key} scope="col" className={`px-4 py-3 font-medium ${c.align === 'right' ? 'text-right' : ''}`}>
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} className="border-b border-line align-top last:border-0">
                                {columns.map((c) => (
                                    <td key={c.key} className={`px-4 py-3 ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.className ?? ''}`}>
                                        {cell(c, row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
