# Design system: "Nacrt" (draft)

The investor's capital is drawn like an architectural plan. REM is a real-estate group, so the visual language comes from its own trade (floor plans, elevations, drawing conventions) instead of generic fintech dashboards.

## Concept

- **The allocation is a floor plan** (`Components/FloorPlan.jsx`). Each category is a room sized by its percent. Under 100% leaves an empty lot (dashed, "Unallocated"). Over 100% the plan runs past the lot boundary and the excess is hatched. The 100% rule is seen, not read.
- **An unsent plan has dashed walls; a sent plan has solid walls.** Sending is what turns the walls solid.
- **Projects have a technical drawing** (`Components/Elevation.jsx`, `lib/elevation.js`) generated from the project's data. Construction rises floor by floor; renovation, rental and furnishing fill in units from the bottom; stocks and businesses are drawn solid (no progress layer). It also stands in when a project photo is missing or fails to load.

## Line grammar (used everywhere, never decorative)

| Line | Means | Where |
|---|---|---|
| Solid | actual, sent, built | `tag--actual`, walls of a sent plan, built part of a drawing, `k-actual` underline |
| Dashed | target, planned, not sent | `tag--target`, walls of an unsent plan, remaining progress, disabled primary button, `k-target` underline |
| Outline | historical | `tag--historical` |
| Hatching | simulated, or over the limit | `tag--simulated`, demo badge, excess over 100% |

Every performance figure carries one of the four tags (`Components/FigureTag.jsx`). Diagonal hatching means only "simulated / over the limit"; no category pattern uses diagonals.

**Green (`text-pos`) is only for actual results.** Targets, historical returns and the weighted average stay in ink, so they never read as a promise.

## Tokens (`resources/css/app.css`)

Semantic colours switch with the theme (light by default, dark via `prefers-color-scheme` or the Profile setting, stored per device in `localStorage`):

| Utility | Light | Dark | Use |
|---|---|---|---|
| `bg-bg` | `#F0EEE7` | `#08111F` | page |
| `bg-surface` | `#F8F7F3` | `#0F1A2C` | inputs, bars, sheets |
| `text-ink` | `#0C1829` | `#ECE9E1` | text, lines, primary button |
| `text-ink-2` | `#3B4656` | `#B9BEC8` | secondary text |
| `text-ink-3` | `#59626F` | `#939BA8` | labels, meta |
| `text-champ` | `#9A8050` | `#CDB78E` | focus ring, active marker, slider cap |
| `text-pos` | `#17634A` | `#63C79F` | actual results, "sent" |
| `text-warn` | `#A23F1B` | `#EE8A63` | over 100%, errors |

Contrast on the page background: ink 15:1, ink-2 8:1, ink-3 5.3:1, pos 6.2:1, warn 5.5:1; champagne 3.2:1 (non-text only). The admin area is always light (`data-theme="light"` on its layout). The old palette names (`navy-*`, `ivory-*`, ...) still exist and are mapped onto the new colours.

- **Type:** Geologica (Cyrillic-native) for everything, light weights for big numbers; Martian Mono only for numbers, codes and dates. Loaded from fonts.bunny.net.
- **Shape:** everything is square (all `--radius-*` are 0). Only people (avatars, `rounded-full`) are round.
- **Icons:** Phosphor, Light weight, one family (`IconContext` in `app.jsx`).
- **Category patterns:** `lib/patterns.js` maps a category slug to its hatch (`pat-rental`, `pat-renovation`, ...); categories added later get a stable one from the cycle.
- **Motion:** 150 to 200 ms, ease-out, only as feedback. `prefers-reduced-motion` turns it off.

## Components

| Component | Notes |
|---|---|
| `FloorPlan` | Binary, order-preserving treemap (`lib/floorplan.js`): rooms keep their order (category order) everywhere. `draft` = dashed walls; `mini` = 14 px strip. |
| `AllocationCard` | Switch ("In plan"), the exact percent as a number input, a ruler slider in 5% steps, and − / + buttons so dragging is never the only way (WCAG 2.5.7). |
| `PlanDock` | Phone: pinned above the tab bar, with the mini plan while the big plan is off screen, the status message (with "Show" when over 100%) and the send button. Desktop: part of the sticky left column. |
| `ProgressBar` | Solid to the value, dashed to the end. No filled track. |
| `PrivacyChoice` | The chosen option is fully inverted. |
| `ProjectImage` | Credit under the photo; falls back to the drawing. |

## Rules

1. Mobile first: no horizontal scrolling at 360 px; touch targets at least 44 px.
2. Formal address ("Вие") in Macedonian copy; no promise-like wording about returns.
3. Numbers: `formatEur`, `formatNumber`, `formatPct` (decimal comma in Macedonian), `formatDayMonth` (own month names). Never rely on `Intl` for `mk`: Chrome has no Macedonian locale data.
4. New screens: use the semantic utilities (`bg-bg`, `text-ink`, `border-line`...), not raw hex values.
