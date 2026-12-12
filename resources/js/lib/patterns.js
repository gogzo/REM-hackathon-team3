/**
 * Each category has its own colour and its own "material" hatch (see app.css), so colour is never the only cue.
 * The colour follows the category everywhere (plan, charts, lists), never its rank.
 */
const SLUGS = ['rental', 'renovation', 'stocks', 'business', 'construction', 'furnishing'];

const slugFor = (category) => (SLUGS.includes(category?.slug) ? category.slug : SLUGS[(Number(category?.id) || 0) % SLUGS.length]);

/** Only the colour: sets --c for the element (used by .swatch, .tint, .fp__room, bars...). */
export const colorFor = (category) => `c-${slugFor(category)}`;

/** Pattern and colour together. Known slugs get their own; categories added later by REM get a stable pair from the cycle. */
export const patternFor = (category) => `pat-${slugFor(category)} ${colorFor(category)}`;

/** What kind of drawing a project gets, from its category. */
const KIND = { rental: 'rental', renovation: 'renovation', stocks: 'equities', business: 'business', construction: 'construction', furnishing: 'furnishing' };
export const drawingKind = (category) => KIND[category?.slug] ?? 'rental';
