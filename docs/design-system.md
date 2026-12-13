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

The palette is the team's (12.12.2026): white `#FFFFFF`, porcelain `#EDEDED`, REM red `#C8102E`, gray `#5A5A5A`, black `#222222`.

| Utility | Light | Dark | Use |
|---|---|---|---|
| `bg-bg` | `#FFFFFF` | `#161616` | page, the active tab's pocket |
| `bg-surface` | `#FFFFFF` | `#222222` | inputs, docks, sheets |
| `bg-surface-2` | `#EDEDED` | `#2E2E2E` | secondary sections, tab bar, active sidebar item |
| `text-ink` | `#222222` | `#F4F4F4` | text, lines |
| `text-ink-2` | `#5A5A5A` | `#C4C4C4` | secondary text |
| `text-ink-3` | `#6B6B6B` | `#A6A6A6` | labels, meta |
| `bg-cta` | `#C8102E` | `#C8102E` | primary button, active step, switch on |
| `text-accent` | `#C8102E` | `#FF5A6E` | active state (tab icon, sidebar marker), focus ring, slider cap, locks |
| `text-pos` | `#17694A` | `#4CC38A` | actual results, "sent" |
| `text-warn` | `#C8102E` | `#FF6B7D` | over 100%, over budget, errors |

Contrast on white: ink 15.9:1, ink-2 6.9:1, ink-3 5.3:1 (4.5:1 on porcelain), red 5.9:1, pos 6.4:1. White on the red button 5.9:1. The admin area is always light (`data-theme="light"` on its layout). The old palette names (`navy-*`, `ivory-*`, ...) still exist and are mapped onto the new colours.

- **Type:** Manrope (Cyrillic) for everything, self-hosted from the `@fontsource-variable/manrope` package (one variable file per script; Latin and Cyrillic are preloaded). Scale from the developer handoff: `type-h1` 40/64 px (800), `type-h2` 32/44 px (700), `type-h3` 24/28 px (700), body 16 px, labels 13/14 px (`label-caps`), mobile/desktop. Big numbers are bold with tabular figures (`figure`, `mono`).
- **Shape:** everything is square (all `--radius-*` are 0), lines 1 to 2 px, no shadows. Round: people (avatars) and the active tab's pocket.
- **Tab bar (phone):** porcelain bar; the active tab sits in a white pocket cut into it, drawn as one continuous line (`Components/TabBar.jsx`).
- **Admin navigation:** `Layouts/AdminShell.jsx` (persistent layout of every Admin page). Desktop: a grouped sidebar (Investments, Portfolio, Security) with the same sliding marker, a red count of plans awaiting review (`adminNav` shared prop, admins only) and the signed-in account with language and sign-out. Phone: no tab bar; the top bar's button names the current page and drops down the same grouped menu.
- **Navigation is single-page:** every Portal page gets `Layouts/PortalShell.jsx` as its persistent layout (`layout` in `app.jsx`), so the sidebar, top bar and tab bar stay mounted. On a tap the pocket (phone) and the sidebar marker (desktop) slide (420 ms, a CSS transform, so the browser runs it off the main thread and it stays smooth while the next page renders; interruptible); the page itself swaps in place with no fade, like an app. The tab pages are prefetched once the current page has loaded and the browser is idle (`useNavTransition`, 1 min), so the swap is instant without competing with the page's own loading; the cache is flushed and refilled after every non-GET request (plan sent, profile, language). Background prefetches never move the marker. Pages still use `PortalLayout` for their title and content. Reduced motion turns the movement off.
- **Smoothness:** content that appears inside a page (a category switched on, the unsent-changes note, the dock's mini plan, the "will be locked" warning) opens with `.reveal` (height and fade, 260 ms) instead of pushing the page in one jump; status lines that change length reserve two lines (`min-h-[2lh]`); filtered project results cross-fade (view transition). Animate only `transform` and `opacity` for movement that follows a tap.
- **Payload:** page data is sent as plain UTF-8 and the translations only once per language (`Inertia::once`), so a page visit or prefetch is a few kB. Project photos are requested at the size of their slot (`lib/images.js`).
- **Icons:** Phosphor, Light weight, one family (`IconContext` in `app.jsx`).
- **Category colours and patterns:** `lib/patterns.js` maps a category slug to its colour (`c-rental` sets `--c`) and its hatch (`pat-rental`); `patternFor()` returns both, `colorFor()` only the colour. Categories added later get a stable pair from the cycle. The colour follows the category everywhere: plan rooms (tinted), mini plan and bars (full), swatches, slider fill, step 2 progress line, project partitions (light = planned, dark = in use). Red is never a category colour (it is the action colour), and neither is green (actual results only).

  | Category | Light | Dark |
  |---|---|---|
  | rental | `#257DE0` | `#338CED` |
  | renovation | `#F47230` | `#E76624` |
  | stocks | `#6A4CE2` | `#9887EF` |
  | business | `#00B894` | `#00A888` |
  | construction | `#F2A600` | `#D28E05` |
  | furnishing | `#EE7FAC` | `#E24D8B` |

  Checked with the data-viz validator in this order (the category order): adjacent pairs CVD ΔE ≥ 11.8 light / 11.1 dark, normal vision ≥ 20.5 / 21.1. Four light colours are below 3:1 on white, so a colour is never alone: every room, bar and swatch has a text label and its hatch.
- **Motion:** 150 to 200 ms, ease-out, only as feedback. `prefers-reduced-motion` turns it off.

## Components

| Component | Notes |
|---|---|
| `FloorPlan` | Binary, order-preserving treemap (`lib/floorplan.js`): rooms keep their order (category order) everywhere. `draft` = dashed walls; `mini` = 14 px strip. |
| `AllocationCard` | Switch ("In plan"), the exact percent as a number input, a ruler slider in 5% steps, and − / + buttons so dragging is never the only way (WCAG 2.5.7). |
| `PlanDock` | Phone: pinned above the tab bar, with the mini plan while the big plan is off screen and the status message (with "Show" when over 100%). Step 1 ends in "Next step: projects", step 2 in the send button. Desktop: part of the sticky left column. |
| `PlanSteps` | The plan's two steps (categories, projects). Step 2 opens once step 1 adds up to 100%. |
| `ProjectSplit` | Step 2: per chosen category, its projects that are not completed, with an amount (typed, − / +, "Rest"). Money already in use shows a lock and cannot go below its amount. In the floor plan, projects are drawn as partitions: dashed = planned, solid = in use. |
| `CapitalDisplay` | The capital REM set on the account, read-only. |
| `ProgressBar` | Solid to the value, dashed to the end. No filled track. |
| `PrivacyChoice` | The chosen option is fully inverted. |
| `ProjectImage` | Credit under the photo; falls back to the drawing. |

## Rules

1. Mobile first: no horizontal scrolling at 360 px; touch targets at least 44 px.
2. Formal address ("Вие") in Macedonian copy; no promise-like wording about returns.
3. Numbers: `formatEur`, `formatNumber`, `formatPct` (decimal comma in Macedonian), `formatDayMonth` (own month names). Never rely on `Intl` for `mk`: Chrome has no Macedonian locale data.
4. New screens: use the semantic utilities (`bg-bg`, `text-ink`, `border-line`...), not raw hex values.
