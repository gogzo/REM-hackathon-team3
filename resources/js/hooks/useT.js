import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';
import { setFormatLocale } from '@/lib/format';

/**
 * Translation hook. Strings come from lang/{locale}.json, shared by HandleInertiaRequests.
 * t('plan.reduce_by', { n: 5 }) replaces ":n" in the string.
 */
export default function useT() {
    const { translations = {}, locale = 'mk' } = usePage().props;
    setFormatLocale(locale);

    const t = useCallback(
        (key, params = {}) => {
            let text = translations[key] ?? key;
            for (const [name, value] of Object.entries(params)) {
                text = text.replaceAll(`:${name}`, String(value));
            }
            return text;
        },
        [translations],
    );

    /** Picks the _mk or _en column of a bilingual record. */
    const pick = useCallback((record, field) => record?.[`${field}_${locale}`] ?? record?.[`${field}_mk`] ?? '', [locale]);

    return { t, locale, pick };
}
