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

// Building an Intl.NumberFormat is slow and the plan screen formats dozens of amounts on every keystroke,
// so each formatter is made once per language and reused.
const formatters = new Map();
const formatter = (key, make) => {
    if (!formatters.has(key)) formatters.set(key, make());
    return formatters.get(key);
};

/** mk → "200.000 €", en → "€200,000". */
export function formatEur(n, locale = 'mk') {
    const tag = localeTag(locale);
    return formatter(`eur:${tag}`, () => new Intl.NumberFormat(tag, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })).format(Number(n) || 0);
}

// The interface language, kept in step by useT(), so formatPct() needs no locale argument at every call site.
let CURRENT = 'mk';
export const setFormatLocale = (locale) => {
    CURRENT = locale === 'en' ? 'en' : 'mk';
};

/** Signed percentage with one decimal, with the right decimal mark: mk "+18,4%", en "+18.4%". */
export function formatPct(n, { signed = true, locale = CURRENT } = {}) {
    const value = Number(n) || 0;
    const sign = signed && value > 0 ? '+' : value < 0 ? '−' : '';
    const digits = Math.abs(value).toFixed(1);
    return `${sign}${locale === 'en' ? digits : digits.replace('.', ',')}%`;
}

const MONTHS = {
    mk: ['јан', 'фев', 'мар', 'апр', 'мај', 'јун', 'јул', 'авг', 'сеп', 'окт', 'ное', 'дек'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Day and short month for timelines: mk "12 дек", en "12 Dec". Own names, because Chrome has no Macedonian month data. */
export function formatDayMonth(iso, locale = CURRENT) {
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.getDate()} ${(MONTHS[locale] ?? MONTHS.mk)[d.getMonth()]}`;
}

export function formatNumber(n, locale = 'mk') {
    const tag = localeTag(locale);
    return formatter(`num:${tag}`, () => new Intl.NumberFormat(tag, { maximumFractionDigits: 0 })).format(Number(n) || 0);
}

/** mk → "1.12.2026" (numeric, so it never depends on Macedonian month names), en → "1 Dec 2026". */
export function formatDate(iso, locale = 'mk') {
    if (!iso) return '';
    const en = locale === 'en';
    const make = () => new Intl.DateTimeFormat(en ? 'en-IE' : 'de-DE', en ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'numeric', year: 'numeric' });
    return formatter(`date:${en ? 'en' : 'mk'}`, make).format(new Date(iso));
}

/** Hours and minutes ("14:05"). */
export function formatTime(iso, locale = 'mk') {
    const tag = localeTag(locale);
    return formatter(`time:${tag}`, () => new Intl.DateTimeFormat(tag, { timeStyle: 'short' })).format(new Date(iso));
}
