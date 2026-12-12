# Access control

All checks run on the server. Hiding a button in React is never the protection.

## Authentication

- Sign-in only; there is no public registration. Admins create investor accounts.
- Login is limited to **5 attempts per minute per e-mail + IP** (`LoginRequest`). The 6th attempt is refused with a wait time.
- The session ID is regenerated on login and the session is invalidated on logout.
- Disabled accounts (`is_active = false`) cannot sign in, and an open session is ended on the next request.
- Password reset never reveals whether an e-mail exists: the answer is always the same.
- Guests are redirected to `/login` from every protected page.

## Roles

| Role | Area | Middleware |
|---|---|---|
| `investor` | `/portal/*` | `auth`, `role:investor` |
| `admin` | `/admin/*` | `auth`, `role:admin` |

`App\Http\Middleware\EnsureRole` returns **403** when the role does not match, so an investor cannot open `/admin` and an admin cannot open `/portal`. After login each role is sent to its own area.

## Data isolation

- Portal controllers never read a `user_id` from the request. They always start from `auth()->user()`, e.g. `$request->user()->investmentPlan`.
- `InvestmentPlanPolicy`: an investor may only view and update **their own** plan; only admins can list all plans or review one.
- `ProjectPolicy`: investors may view projects; only admins may create, update or delete them.
- Models have explicit `$fillable` lists. `role`, `is_active`, plan `status` and review fields are set in code, never mass-assigned.
- Every write goes through a FormRequest (`app/Http/Requests`).
- Inertia props are built with API Resources. They never include passwords, remember tokens, the admin note (to investors) or any other investor's data.

## What each role sees

**Investor**
- Their own plan, its allocation and simulated return.
- All projects (active and completed) and their updates; project data is not personal.
- Category historical returns.
- Their own profile, language, privacy choice and password.
- No other investor's name, e-mail, capital or plan. The privacy choice (public or anonymous alias) is stored for community features; no current screen lists other investors.

**Admin**
- Overview counts; every submitted plan with its allocation; the review note.
- Investor accounts (name, e-mail, language, plan status, access). Not passwords.
- Categories, projects and project updates (full CRUD).
- The audit log.

## Audit trail

`App\Services\Auditor` writes a row to `audit_logs` from the controller for:

| Action | When |
|---|---|
| `plan.submitted` | An investor saves/confirms a plan. |
| `plan.reviewed` | An admin marks a plan as reviewed or changes the note. |
| `investor.created`, `investor.updated`, `investor.enabled`, `investor.disabled` | Admin manages accounts. |
| `category.created/updated/deleted` | Admin manages categories. |
| `project.created/updated/deleted` | Admin manages projects. |
| `project_update.created/updated/deleted` | Admin manages project news. |
| `profile.updated`, `profile.password_changed` | A user changes their own profile. |

Each row stores who, what, which record, the changed fields (old → new, passwords redacted), the IP and the time. The log is read-only in the admin panel (`/admin/audit-log`, filters by user and action).

## HTTP security

- Headers on every response: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and `Strict-Transport-Security` in production.
- HTTPS URLs are forced in production.
- CSRF protection on every form (Laravel default); an expired session shows "Your session expired" instead of an error page.
- 403/404/500/503 use a branded error page; stack traces appear only with `APP_DEBUG=true`.

## Tests that cover this

`tests/Feature/AccessControlTest.php`, `LoginTest.php`, `PlanSaveTest.php` (IDOR: an investor cannot reach another investor's plan) and `AdminTest.php`.
