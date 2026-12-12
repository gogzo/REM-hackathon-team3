/** Each category has its own "material" hatch (see app.css), so colour is never the only cue. */
const BY_SLUG = {
    rental: 'pat-rental',
    renovation: 'pat-renovation',
    stocks: 'pat-stocks',
    business: 'pat-business',
    construction: 'pat-construction',
    furnishing: 'pat-furnishing',
};
const CYCLE = Object.values(BY_SLUG);

/** Known slugs get their own pattern; categories added later by REM get a stable one from the cycle. */
export const patternFor = (category) => BY_SLUG[category?.slug] ?? CYCLE[(Number(category?.id) || 0) % CYCLE.length];

/** What kind of drawing a project gets, from its category. */
const KIND = { rental: 'rental', renovation: 'renovation', stocks: 'equities', business: 'business', construction: 'construction', furnishing: 'furnishing' };
export const drawingKind = (category) => KIND[category?.slug] ?? 'rental';
