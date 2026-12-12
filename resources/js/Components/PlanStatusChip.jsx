import useT from '@/hooks/useT';
import { formatDate } from '@/lib/format';

const TONES = {
    draft: 'bg-ivory-100 text-navy-800 border-ivory-200',
    submitted: 'bg-ivory-100 text-champagne-700 border-champagne-400/60',
    reviewed: 'bg-emerald-600/10 text-emerald-700 border-emerald-600/30',
};

const ON_DARK = {
    draft: 'bg-ivory-50/10 text-ivory-100 border-ivory-100/30',
    submitted: 'bg-champagne-400/10 text-champagne-400 border-champagne-400/50',
    reviewed: 'bg-emerald-300/10 text-emerald-300 border-emerald-300/40',
};

export default function PlanStatusChip({ plan, withDate = true, onDark = false }) {
    const { t, locale } = useT();
    if (!plan) return null;

    const label =
        plan.status === 'submitted' && withDate
            ? t('plan.status.submitted_on', { date: formatDate(plan.submitted_at, locale) })
            : t(`plan.status.${plan.status}`);

    return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${(onDark ? ON_DARK : TONES)[plan.status]}`}>{label}</span>;
}
