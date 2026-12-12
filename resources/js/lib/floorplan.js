/**
 * Binary, order-preserving treemap. Splits the list where the two halves are closest in weight
 * and cuts along the longer side, so it reads like a floor plan and rooms never jump around.
 * @param {Array<{v:number}>} items
 */
export function layoutPlan(items, x, y, w, h, out = []) {
    if (!items.length) return out;
    if (items.length === 1) {
        out.push({ ...items[0], x, y, w, h });
        return out;
    }
    const sum = items.reduce((a, b) => a + b.v, 0);
    let acc = 0;
    let best = 1;
    let diff = Infinity;
    for (let k = 1; k < items.length; k++) {
        acc += items[k - 1].v;
        const d = Math.abs(acc - sum / 2);
        if (d < diff) {
            diff = d;
            best = k;
        }
    }
    const a = items.slice(0, best);
    const b = items.slice(best);
    const sa = a.reduce((s, i) => s + i.v, 0);
    if (w >= h) {
        const wa = (w * sa) / sum;
        layoutPlan(a, x, y, wa, h, out);
        layoutPlan(b, x + wa, y, w - wa, h, out);
    } else {
        const ha = (h * sa) / sum;
        layoutPlan(a, x, y, w, ha, out);
        layoutPlan(b, x, y + ha, w, h - ha, out);
    }
    return out;
}
