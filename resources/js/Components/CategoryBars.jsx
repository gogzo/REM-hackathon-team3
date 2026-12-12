import CategoryReturnList from '@/Components/CategoryReturnList';
import useT from '@/hooks/useT';
import { formatPct } from '@/lib/format';

/** Historical return of every category; the ones in the investor's plan are drawn with their material, the rest as outlines. */
export default function CategoryBars({ categories, selectedIds }) {
    const { t, pick } = useT();
    const summary = categories.map((c) => `${pick(c, 'short')} ${formatPct(c.historical_return)}`).join(', ');
    return (
        <div role="img" aria-label={t('analytics.chart_label', { summary })}>
            <CategoryReturnList categories={categories} selectedIds={selectedIds} />
        </div>
    );
}
