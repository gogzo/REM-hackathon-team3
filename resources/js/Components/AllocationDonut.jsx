import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import useT from '@/hooks/useT';
import { formatEur } from '@/lib/format';

/** Navy and champagne only: in this portal green is reserved for positive performance. */
export const SLICE_COLORS = ['#111C2E', '#B39A5E', '#34445F', '#C9B37E', '#7D6A3D', '#6B7A93', '#1A2740', '#D9CBA6'];

export default function AllocationDonut({ allocations }) {
    const { t, locale, pick } = useT();
    const data = allocations.map((a) => ({ name: pick(a.category, 'short'), value: a.percent, amount: a.amount }));
    const summary = data.map((d) => `${d.name} ${d.value}%`).join(', ');

    return (
        <div className="grid items-center gap-5 sm:grid-cols-[160px_1fr] lg:grid-cols-1 xl:grid-cols-[160px_1fr]">
            <div className="mx-auto size-44" role="img" aria-label={t('dashboard.donut_label', { summary })}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={data} dataKey="value" innerRadius="62%" outerRadius="100%" paddingAngle={1.5} stroke="none" isAnimationActive={false}>
                            {data.map((d, i) => (
                                <Cell key={d.name} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <ul className="space-y-2.5">
                {data.map((d, i) => (
                    <li key={d.name} className="flex items-center gap-3 text-sm">
                        <span className="size-3 shrink-0 rounded-full" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-navy-900">{d.name}</span>
                        <span className="w-10 shrink-0 text-right font-medium tabular-nums">{d.value}%</span>
                        <span className="w-20 shrink-0 text-right tabular-nums text-navy-600">{formatEur(d.amount, locale)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
