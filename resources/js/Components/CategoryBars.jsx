import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';

/** Historical return of every category; the investor's selected ones in emerald, the rest in ivory. */
export default function CategoryBars({ categories, selectedIds }) {
    const { t, pick } = useT();
    const data = categories.map((c) => ({ name: pick(c, 'short'), value: c.historical_return, selected: selectedIds.has(c.id) }));
    const summary = data.map((d) => `${d.name} ${formatPct(d.value)}`).join(', ');

    return (
        <div role="img" aria-label={t('analytics.chart_label', { summary })} style={{ height: data.length * 46 + 10 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }} barCategoryGap={10}>
                    <XAxis type="number" hide domain={[0, 'dataMax']} />
                    <YAxis type="category" dataKey="name" width={104} tickLine={false} axisLine={false} tick={{ fill: '#111C2E', fontSize: 13 }} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                        {data.map((d) => (
                            <Cell key={d.name} fill={d.selected ? '#1F7A5A' : '#E9E1D2'} />
                        ))}
                        <LabelList dataKey="value" position="right" formatter={(v) => formatPct(v)} style={{ fill: '#111C2E', fontSize: 13, fontWeight: 600 }} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
