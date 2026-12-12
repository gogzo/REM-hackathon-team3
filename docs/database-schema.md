# Database schema

Migrations are in `database/migrations`. Money is stored as whole euros (`unsigned integer`), returns as percentages with two decimals (`decimal(5,2)`), so `18.40` means +18.4%.

## Tables

| Table | Purpose |
|---|---|
| `users` | Everyone who can sign in: investors and admins. |
| `categories` | The investment categories an investor can allocate to (renovation, construction, rental…). |
| `projects` | REM projects, active or completed, each in one category. |
| `project_updates` | Dated progress news for a project, in MK and EN. |
| `investment_plans` | One plan per investor: capital and review status. |
| `plan_allocations` | The plan's split across categories, in whole percent. Always sums to 100. |
| `audit_logs` | Append-only record of admin changes, plan submissions and profile changes. |
| `sessions`, `password_reset_tokens`, `cache`, `jobs`, `failed_jobs` | Laravel framework tables. |

## Columns

### users
| Column | Notes |
|---|---|
| `id`, `name`, `email` (unique), `password` (bcrypt), `remember_token` | Standard Laravel fields. |
| `role` | `investor` or `admin`. Never mass-assignable; set only by an admin action or the console. |
| `locale` | `mk` or `en`, the user's interface language. |
| `is_public` | The investor's privacy choice: visible by name, or anonymous. |
| `public_alias` | Unique, generated on creation, e.g. "Анонимен инвеститор #1042". |
| `is_active` | `false` blocks sign-in and signs out an open session. |

### categories
`slug` (unique), `name_mk`, `name_en`, `short_mk`, `short_en`, `historical_return`, `icon` (one of the values of `App\Enums\CategoryIcon`), `sort_order`, `is_active`. Only active categories can be chosen in a new plan. A category that a project or plan uses cannot be deleted; deactivate it instead.

### projects
`category_id` (restrict on delete), `name`, `location_mk`, `location_en`, `status` (`active`/`completed`), `invested`, `target_value`, `target_return`, `actual_return` (only for completed projects), `progress` (0–100), `image_url` (https only), `image_credit`, `description_mk`, `description_en`, `completed_at`.

### project_updates
`project_id` (cascade on delete), `title_mk`, `title_en`, `body_mk`, `body_en`, `published_at`.

### investment_plans
`user_id` (unique: one plan per investor; cascade on delete), `capital` (1.000 – 100.000.000 €), `status` (`draft`/`submitted`/`reviewed`), `submitted_at`, `reviewed_at`, `reviewed_by` (admin user, null on delete), `admin_note` (internal, never sent to the investor).

### plan_allocations
`investment_plan_id` (cascade), `category_id` (restrict), `percent` (1–100). Unique on (`investment_plan_id`, `category_id`). The 100% total is enforced by `SavePlanRequest` before the transaction that replaces the rows.

### audit_logs
`user_id` (who acted, null on delete), `action` (e.g. `plan.submitted`, `project.updated`), `auditable_type` + `auditable_id` (the record; types use a morph map: `user`, `category`, `project`, `project_update`, `investment_plan`), `changes` (JSON `{field: {old, new}}`, passwords and remember tokens redacted), `ip`, `created_at`. There is no `updated_at`: rows are never changed.

## Relationships

```
users 1 ── 0..1 investment_plans 1 ── * plan_allocations * ── 1 categories
categories 1 ── * projects 1 ── * project_updates
users 1 ── * audit_logs * ── 0..1 <any audited record>
```

## Derived figures

Nothing calculated is stored. `App\Services\PlanCalculator` computes, for each allocation, `amount = floor(capital × percent / 100)` and the contribution `percent × historical_return / 100`, and the plan's weighted return `Σ(percent × historical_return) / Σ percent`, rounded to one decimal. The React side mirrors this in `resources/js/lib/plan.js` for the live preview only; the server value is the one that is shown after saving.
