const supports = (tag) => {
    try {
        return Intl.NumberFormat.supportedLocalesOf([tag]).length > 0;
    } catch {
        return false;
    }
};

/**
 * Chrome ships without Macedonian locale data, so mk-MK would silently fall back to English ("€200,000").
 * de-DE formats euros exactly as Macedonian does ("200.000 €"), so it is the fallback.
 */
const MK_NUMBER_TAG = supports('mk-MK') ? 'mk-MK' : 'de-DE';

export const localeTag = (locale) => (locale === 'en' ? 'en-IE' : MK_NUMBER_TAG);

/** mk → "200.000 €", en → "€200,000". */
export function formatEur(n, locale = 'mk') {
    return new Intl.NumberFormat(localeTag(locale), {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
    }).format(Number(n) || 0);
}

/** Signed percentage with one decimal: "+18.4%". */
export function formatPct(n, { signed = true } = {}) {
    const value = Number(n) || 0;
    const sign = signed && value > 0 ? '+' : value < 0 ? '−' : '';
    return `${sign}${Math.abs(value).toFixed(1)}%`;
}

export function formatNumber(n, locale = 'mk') {
    return new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 0 }).format(Number(n) || 0);
}

/** mk → "1.12.2026" (numeric, so it never depends on Macedonian month names), en → "1 Dec 2026". */
export function formatDate(iso, locale = 'mk') {
    if (!iso) return '';
    const options = locale === 'en' ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat(locale === 'en' ? 'en-IE' : 'de-DE', options).format(new Date(iso));
}
