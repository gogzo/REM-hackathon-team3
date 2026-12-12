import useT from '@/hooks/useT';
import { formatDate } from '@/lib/format';

/** draft = dashed (not sent), submitted / reviewed = solid. */
export default function PlanStatusChip({ plan, withDate = true }) {
    const { t, locale } = useT();
    if (!plan) return null;

    const label =
        plan.status === 'submitted' && withDate ? t('plan.status.submitted_on', { date: formatDate(plan.submitted_at, locale) }) : t(`plan.status.${plan.status}`);
    const kind = plan.status === 'draft' ? 'target' : 'actual';

    return <span className={`tag tag--${kind} h-7 px-2 text-sm`}>{label}</span>;
}
