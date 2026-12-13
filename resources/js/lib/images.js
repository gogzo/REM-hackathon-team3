/**
 * Project photos come from Unsplash, which serves any width on request. Ask for what the slot needs instead
 * of the stored 1200 px (a 72 px thumbnail was downloading the full photo). Other hosts are left as they are.
 */
const isSized = (url) => {
    try {
        return new URL(url).hostname === 'images.unsplash.com';
    } catch {
        return false;
    }
};

export function sizedImage(url, width) {
    if (!url || !isSized(url)) return url;
    const u = new URL(url);
    u.searchParams.set('w', String(width));
    return u.toString();
}

/** `srcset` for the browser to pick a width from (with `sizes`); undefined for hosts that cannot resize. */
export function imageSrcSet(url, widths = [480, 800, 1200]) {
    if (!url || !isSized(url)) return undefined;
    return widths.map((w) => `${sizedImage(url, w)} ${w}w`).join(', ');
}
