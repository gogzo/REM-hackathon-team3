# REM INVEST — Private Investor Portal

A private portal where REM's investors build an investment plan across categories (renovation, construction, rental, furnishing, stocks, businesses), see a simulated return, follow REM's projects and their updates, and where REM's team reviews submitted plans.

Macedonian by default, with an English switch. Mobile-first (bottom navigation on phones, a sidebar on desktop).

> **All figures are demo data.** See [docs/data-integrity.md](docs/data-integrity.md). The portal never moves money.

## Stack

Laravel 12 · Inertia.js · React 19 · Tailwind CSS 4 · Phosphor icons · SQLite in development (MySQL/PostgreSQL in production) · PHPUnit.

## Quick start

```bash
composer run setup          # dependencies, .env, key, SQLite file, migrations, assets
php artisan migrate --seed  # demo data
composer run dev            # server, queue worker and Vite
```

Open http://127.0.0.1:8000.

| Account | Password | Area |
|---|---|---|
| `investor@rem.test` | `password` | Investor portal (`/portal`), 200.000 € plan, +27.2% simulated |
| `elena@rem.test` | `password` | Investor, English, no plan yet |
| `admin@rem.test` | `password` | Admin panel (`/admin`) |

More accounts and settings: [docs/setup.md](docs/setup.md).

```bash
php artisan test   # feature tests: access control, IDOR, plan validation, calculator, admin audit, rate limit
npm run build
```

## What's inside

**Investor (`/portal`)**: Home (capital, simulated return, allocation, latest project news) · Investments in two steps (1: categories with sliders and a live total; 2: euros per project that is not completed, with money already in use locked; then "Send the plan"). The capital is set by REM, not by the investor · Projects (active/completed, search, category filter, detail with updates) · Analytics (return by category, allocation table, insights, methodology) · Profile (details, language, public/anonymous choice, password).

**Admin (`/admin`)**: Overview · Plans (filter, detail, admin note, *Mark as reviewed*) · Investors (create, edit, set capital, enable/disable; there is no self sign-up) · Categories · Projects with nested updates and a "Funds are in use" switch that locks investors' money in that project · read-only Audit log.

**REM Помошник (`/portal`, top bar)**: a chat assistant that explains the investor's plan and figures, runs what-if simulations and can pre-fill the plan form (the investor still sends it). Uses Groq by default (free tier); needs `GROQ_API_KEY` in `.env`; see [docs/assistant.md](docs/assistant.md).

Every performance figure is tagged *Historical*, *Target*, *Simulated* or *Actual*.

## Documentation

| Document | Contents |
|---|---|
| [docs/setup.md](docs/setup.md) | Local setup, demo logins, settings |
| [docs/assistant.md](docs/assistant.md) | REM Помошник: using it, setting up the API key, how it works |
| [docs/deployment.md](docs/deployment.md) | VPS deployment: nginx, HTTPS, production `.env`, caches, queue worker |
| [docs/database-schema.md](docs/database-schema.md) | Tables, columns, relations, how figures are derived |
| [docs/access-control.md](docs/access-control.md) | Roles, middleware, policies, what each role sees, audit trail |
| [docs/admin-guide.md](docs/admin-guide.md) | Adding investors, projects and updates; reviewing plans |
| [docs/data-integrity.md](docs/data-integrity.md) | Demo data, calculation methodology, what is needed before going live |
| [docs/design-system.md](docs/design-system.md) | The "Nacrt" design: concept, line grammar, tokens, components, rules |

## Code map

```
app/Http/Controllers/{Auth,Portal,Admin}   thin controllers
app/Http/Requests/{Auth,Portal,Admin}      all validation
app/Http/Resources[/Admin]                 the only shape data leaves the server in
app/Policies                               InvestmentPlanPolicy, ProjectPolicy
app/Services                               PlanCalculator, PlanRules, Auditor
app/Services/Assistant                     REM Помошник: tool loop, tools, Groq and Gemini clients
resources/prompts/assistant.txt            the assistant's system prompt
resources/js/Pages/{Auth,Portal,Admin}     Inertia pages
resources/js/Components                    shared UI (FigureTag, AllocationCard, DataTable…)
resources/js/hooks, resources/js/lib       useT, usePlanDraft; formatting and plan maths
lang/mk.json, lang/en.json                 UI strings
```

## Images

Project photos are from [Unsplash](https://unsplash.com) and are credited on each image.

---

Built with Brainster Next
