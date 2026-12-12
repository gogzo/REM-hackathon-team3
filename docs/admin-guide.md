# Admin guide

Sign in with an admin account; you land on **/admin → Преглед / Overview**, which shows the number of investors, active and completed projects, and plans waiting for review.

Every change you make is written to the **Ревизорски дневник / Audit log** with your name, the time and the changed fields.

## Review a plan

1. Open **Планови / Plans**. Filter by status: *Submitted* shows what is waiting.
2. Click the investor's name. You see the capital, the full allocation with amounts, each category's historical return and its contribution, and the simulated weighted return.
3. Optionally write an **admin note**. It is internal; the investor never sees it.
4. Click **Означи како прегледан / Mark as reviewed**. The investor now sees "Reviewed by REM" on their Home and Investments screens.

If the investor changes the plan later, it goes back to *Submitted* and appears in the list again.

The portal never moves money. A reviewed plan is an intention to discuss with the investor, not an order.

## Add an investor

1. **Инвеститори / Investors → Нов инвеститор / New investor.**
2. Enter name, e-mail, interface language and a **temporary password** (at least 8 characters).
3. Save, then give the investor the e-mail and the temporary password through a secure channel (phone, in person). Ask them to change it under **Profile → Password**, or to use "Forgot password" on the login page.

New investors start anonymous; they can choose to be visible in their profile.

**Edit** changes name, e-mail or language; leave the password empty to keep it.
**Disable** blocks sign-in immediately (an open session is ended). Their plan and history are kept. **Enable** restores access.

## Categories

**Категории / Categories** lists every category with its historical return and number of projects.

- **New category**: names and short names in MK and EN, a slug (latin letters, e.g. `renovation`), the historical return in percent, an icon and the order on screen.
- **Active** controls whether investors can choose the category in a new plan.
- A category that is used by a project or a plan cannot be deleted. Deactivate it instead.

## Add a project

1. **Проекти / Projects → Нов проект / New project.**
2. Fill in the name, the location in MK and EN (e.g. "Центар, Скопје" / "Centar, Skopje"), category, investment, target value, target return and progress (0–100%).
3. Image: an `https://` URL and the photographer/source in *Image credit*.
4. Descriptions in MK and EN.
5. Save. You are taken to the project's page, where you can add updates.

When a project is finished, set the status to **Completed**. Two more fields appear: the **actual return** and the **completion date**; both are required. Active projects cannot have an actual return.

## Add a project update

1. Open the project (**Projects → name** or **Edit**).
2. Under **Новости / Updates**, click **Нова новост / New update**.
3. Enter the title in MK and EN, optional text in both languages, and the publication date.
4. Save. Investors see it on the project page and in "Latest activity" on their Home screen.

Edit or delete updates from the same list. Deleting asks for confirmation.

## Audit log

**Ревизорски дневник / Audit log** is read-only. Filter by user or by action (e.g. `plan.reviewed`). Click **Show** to see exactly which fields changed, from what to what.
