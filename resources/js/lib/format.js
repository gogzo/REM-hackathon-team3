const LOCALE_TAGS = { mk: 'mk-MK', en: 'en-IE' };

export const localeTag = (locale) => LOCALE_TAGS[locale] ?? LOCALE_TAGS.mk;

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

export function formatDate(iso, locale = 'mk') {
    if (!iso) return '';
    return new Intl.DateTimeFormat(localeTag(locale), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}
