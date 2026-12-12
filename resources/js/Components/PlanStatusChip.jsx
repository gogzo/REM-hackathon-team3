import useT from '@/hooks/useT';
import { formatDate } from '@/lib/format';

const TONES = {
    draft: 'bg-ivory-100 text-navy-800 border-ivory-200',
    submitted: 'bg-ivory-100 text-champagne-700 border-champagne-400/60',
    reviewed: 'bg-emerald-600/10 text-emerald-700 border-emerald-600/30',
};

export default function PlanStatusChip({ plan, withDate = true }) {
    const { t, locale } = useT();
    if (!plan) return null;

    const label =
        plan.status === 'submitted' && withDate
            ? t('plan.status.submitted_on', { date: formatDate(plan.submitted_at, locale) })
            : t(`plan.status.${plan.status}`);

    return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${TONES[plan.status]}`}>{label}</span>;
}
