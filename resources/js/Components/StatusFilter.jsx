import { router } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** A select that reloads the list with ?status=… (empty = all). */
export default function StatusFilter({ path, value, options, labelKey }) {
    const { t } = useT();
    return (
        <label className="flex items-center gap-2 text-sm">
            <span className="text-navy-600">{t('admin.filter_status')}</span>
            <select
                className="input w-auto"
                value={value}
                onChange={(e) => router.get(path, e.target.value ? { status: e.target.value } : {}, { preserveScroll: true })}
            >
                <option value="">{t('admin.all')}</option>
                {options.map((o) => (
                    <option key={o} value={o}>
                        {t(`${labelKey}.${o}`)}
                    </option>
                ))}
            </select>
        </label>
    );
}
