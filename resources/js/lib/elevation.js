/**
 * Project elevation drawings, generated from the project's data (no stock art).
 * How progress is drawn depends on what the project is:
 *   construction: the building rises (solid up to the level, dashed above, level marker with %);
 *   renovation, rental, furnishing: the shell exists, units (windows) fill in from the bottom;
 *   equities, business: existing assets, drawn solid with no progress layer.
 * Returns an SVG string built only from numbers (the caller passes an escaped label).
 */
const f1 = (n) => Math.round(n * 10) / 10;
const R = (x, y, w, h, c = 's') => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>`;
const L = (x1, y1, x2, y2, c = 's') => `<line class="${c}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`;

export function rng(seed) {
    let h = 2166136261;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

const SPEC = {
    renovation: { floors: 5, fh: 34, bays: 5, bw: 30 },
    rental: { floors: 9, fh: 23, bays: 6, bw: 27 },
    furnishing: { floors: 7, fh: 27, bays: 4, bw: 38 },
    construction: { floors: 11, fh: 21, bays: 5, bw: 30 },
    business: { floors: 4, fh: 30, bays: 8, bw: 26 },
    equities: { floors: 8, fh: 22, bays: 3, bw: 22 },
};

/** One building centred on cx, standing on ground gy. */
export function building(kind, cx, gy, s, r) {
    let b = '';
    let win = '';
    let extra = '';
    const spec = SPEC[kind] ?? SPEC.rental;
    const floors = spec.floors + Math.floor(r() * 2);
    const fh = spec.fh * s;
    const bw = spec.bw * s;
    const bays = spec.bays;
    const W = bw * bays;
    const x = cx - W / 2;
    const ground = kind === 'business' ? fh * 1.35 : fh;
    const H = ground + (floors - 1) * fh;
    const top = gy - H;

    b += R(x, top, W, H);
    for (let f = 1; f < floors; f++) b += L(x, gy - ground - (f - 1) * fh, x + W, gy - ground - (f - 1) * fh, 't');
    for (let f = 1; f < floors; f++) {
        const fy = gy - ground - f * fh;
        for (let k = 0; k < bays; k++) {
            const bx = x + k * bw;
            const ww = bw * (kind === 'furnishing' ? 0.7 : kind === 'rental' ? 0.62 : 0.46);
            const wh = fh * (kind === 'renovation' ? 0.58 : 0.5);
            const wx = bx + (bw - ww) / 2;
            const wy = fy + (fh - wh) / 2 + (kind === 'renovation' ? 2 * s : 0);
            win += R(wx, wy, ww, wh, 'gl');
            if (kind === 'renovation') b += L(wx - 2 * s, wy - 4 * s, wx + ww + 2 * s, wy - 4 * s, 't');
        }
        if (kind === 'rental') {
            b += L(x - 6 * s, fy + fh, x + W + 6 * s, fy + fh);
            for (let k = 0; k < bays; k += 2) b += R(x + k * bw - 2 * s, fy + fh - fh * 0.3, bw * 2 + 4 * s, fh * 0.3, 't');
        }
    }
    const doorW = bw * 0.55;
    b += R(cx - doorW / 2, gy - ground * 0.78, doorW, ground * 0.78);
    for (let k = 0; k < bays; k++) {
        const bx = x + k * bw;
        if (Math.abs(bx + bw / 2 - cx) < bw / 2) continue;
        win += kind === 'business' ? R(bx + bw * 0.12, gy - ground * 0.7, bw * 0.76, ground * 0.6, 'gl') : R(bx + bw * 0.25, gy - ground * 0.72, bw * 0.5, ground * 0.5, 'gl');
    }
    if (kind === 'business') {
        b += R(x, gy - ground - 9 * s, W, 9 * s);
        b += `<polyline class="s" points="${f1(x - 6 * s)},${f1(gy - ground + 4 * s)} ${f1(x + 10 * s)},${f1(gy - ground + 18 * s)} ${f1(x + W - 10 * s)},${f1(gy - ground + 18 * s)} ${f1(x + W + 6 * s)},${f1(gy - ground + 4 * s)}"/>`;
    }
    if (kind === 'renovation') {
        b += R(x - 5 * s, top - 7 * s, W + 10 * s, 7 * s);
        for (let i = 1; i < 4; i++) b += L(x, gy - (ground * i) / 4, x + W, gy - (ground * i) / 4, 't');
    } else b += R(x - 2 * s, top - 4 * s, W + 4 * s, 4 * s);

    if (kind === 'construction') {
        const mx = x + W + 34 * s;
        const jy = top - 34 * s;
        extra += L(mx, gy, mx, jy - 14 * s) + L(mx + 7 * s, gy, mx + 7 * s, jy - 14 * s);
        for (let yy = gy; yy > jy; yy -= 14 * s) extra += L(mx, yy, mx + 7 * s, yy - 14 * s, 't');
        extra += L(mx - 150 * s, jy, mx + 60 * s, jy) + L(mx - 150 * s, jy - 8 * s, mx + 60 * s, jy - 8 * s, 't');
        extra += L(mx + 3.5 * s, jy - 24 * s, mx - 150 * s, jy - 8 * s, 't') + L(mx + 3.5 * s, jy - 24 * s, mx + 60 * s, jy - 8 * s, 't');
        extra += R(mx + 40 * s, jy, 18 * s, 12 * s) + L(mx - 95 * s, jy, mx - 95 * s, top + 30 * s, 't') + R(mx - 101 * s, top + 30 * s, 12 * s, 9 * s);
    }
    return { body: b, win, extra, top, left: x, right: x + W, gy };
}

export function progressArt(kind, bd, progress, clipId, w, h) {
    if (kind === 'construction' && progress < 100) {
        const cut = bd.top + (bd.gy - bd.top + 10) * (1 - progress / 100) - 10;
        return `<defs><clipPath id="${clipId}"><rect x="0" y="${f1(cut)}" width="${w}" height="${h}"/></clipPath></defs>
      <g class="plan">${bd.body}${bd.win}</g><g clip-path="url(#${clipId})">${bd.body}${bd.win}</g>${bd.extra}
      <line class="lvl" x1="${f1(bd.left - 30)}" y1="${f1(cut)}" x2="${f1(bd.right + 30)}" y2="${f1(cut)}"/>
      <text class="lvl-t" x="${f1(bd.left - 34)}" y="${f1(cut + 4)}" text-anchor="end">${Math.round(progress)}%</text>`;
    }
    if ((kind === 'renovation' || kind === 'rental' || kind === 'furnishing') && progress < 100) {
        const cut = bd.gy - ((bd.gy - bd.top) * progress) / 100;
        return `<defs><clipPath id="${clipId}"><rect x="0" y="${f1(cut)}" width="${w}" height="${h}"/></clipPath></defs>
      ${bd.body}<g class="plan">${bd.win}</g><g clip-path="url(#${clipId})">${bd.win}</g>${bd.extra}`;
    }
    return bd.body + bd.win + bd.extra;
}

/** The full drawing for one project, scaled to fill its sheet. */
export function elevationSvg({ id, kind, progress, completed }, { w = 640, h = 420 } = {}) {
    const gy = h - 34;
    const avail = (gy - 24) * 0.86;
    const prog = completed ? 100 : Math.max(0, Math.min(100, Number(progress) || 0));
    let art = '';
    if (kind === 'equities') {
        const xs = [-150, -55, 40, 135];
        const hs = [0.8, 1.15, 0.95, 0.7];
        const m = xs.map((dx, i) => building('equities', dx, gy, hs[i], rng(`${id}${i}`)));
        const span = Math.max(...m.map((b) => b.right)) - Math.min(...m.map((b) => b.left));
        const g = Math.min(avail / Math.max(...m.map((b) => gy - b.top)), (w * 0.74) / span);
        xs.forEach((dx, i) => {
            const bd = building('equities', w / 2 + dx * g, gy, hs[i] * g, rng(`${id}${i}`));
            art += bd.body + bd.win;
        });
    } else {
        const crane = kind === 'construction';
        const m = building(kind, 0, gy, 1, rng(id));
        const mh = gy - m.top + (crane ? 48 : 0);
        const mw = m.right - m.left + (crane ? 95 : 0);
        const sc = Math.min(avail / mh, (w * (crane ? 0.74 : 0.6)) / mw);
        const bd = building(kind, w / 2 - (crane ? 30 * sc : 0), gy, sc, rng(id));
        art = progressArt(kind, bd, prog, `clip-${id}`, w, h);
    }
    return `<svg class="elev" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${art}<line class="g" x1="0" y1="${gy}" x2="${w}" y2="${gy}"/></svg>`;
}

/** A row of buildings for the sign-in page. */
export function skylineSvg() {
    const w = 1200;
    const h = 260;
    const gy = h - 18;
    const rows = [
        ['rental', 85],
        ['renovation', 72],
        ['construction', 36],
        ['furnishing', 58],
        ['business', 100],
        ['equities', 100],
    ];
    let out = '';
    rows.forEach(([kind, progress], i) => {
        const bd = building(kind, 100 + i * 200, gy, 0.74, rng(`sky${i}`));
        out += progressArt(kind, bd, progress, `sky-${i}`, w, h).replace(/<text[^>]*>[^<]*<\/text>/g, '');
    });
    return `<svg class="elev" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${out}<line class="g" x1="0" y1="${gy}" x2="${w}" y2="${gy}"/></svg>`;
}
