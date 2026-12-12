import useT from '@/hooks/useT';

/**
 * Simple accessible table. columns: [{ key, label, render?(row), align?: 'right', className? }]
 */
export default function DataTable({ columns, rows, caption, empty }) {
    const { t } = useT();

    // relative: keeps the sr-only labels inside the scroll box, so they cannot widen the page.
    return (
        <div className="relative overflow-x-auto rounded-2xl border border-ivory-200 bg-white" tabIndex={0} role="region" aria-label={caption}>
            <table className="w-full min-w-[640px] text-sm">
                {caption && <caption className="sr-only">{caption}</caption>}
                <thead>
                    <tr className="border-b border-ivory-200 bg-ivory-50 text-left text-xs text-navy-600">
                        {columns.map((c) => (
                            <th key={c.key} scope="col" className={`px-4 py-3 font-medium ${c.align === 'right' ? 'text-right' : ''}`}>
                                {c.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length} className="px-4 py-10 text-center text-navy-600">
                                {empty ?? t('admin.empty')}
                            </td>
                        </tr>
                    ) : (
                        rows.map((row) => (
                            <tr key={row.id} className="border-b border-ivory-200 align-top last:border-0">
                                {columns.map((c) => (
                                    <td key={c.key} className={`px-4 py-3 ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.className ?? ''}`}>
                                        {c.render ? c.render(row) : row[c.key]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
