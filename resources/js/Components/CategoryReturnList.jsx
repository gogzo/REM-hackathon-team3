import CategoryIcon from '@/Components/CategoryIcon';
import FigureTag from '@/Components/FigureTag';
import ProgressBar from '@/Components/ProgressBar';
import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';

/** One row per category: icon, short name, historical return and a thin bar (scaled to the highest return). */
export default function CategoryReturnList({ categories }) {
    const { pick } = useT();
    const max = Math.max(...categories.map((c) => c.historical_return), 1);

    return (
        <ul className="space-y-4">
            {categories.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ivory-100 text-navy-800">
                        <CategoryIcon name={c.icon} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="truncate text-navy-900">{pick(c, 'short')}</span>
                            <span className="flex items-center gap-2">
                                <FigureTag type="historical" />
                                <span className="font-semibold tabular-nums text-emerald-700">{formatPct(c.historical_return)}</span>
                            </span>
                        </div>
                        <ProgressBar value={c.historical_return} max={max} tone="emerald" label={pick(c, 'short')} className="mt-2" />
                    </div>
                </li>
            ))}
        </ul>
    );
}
