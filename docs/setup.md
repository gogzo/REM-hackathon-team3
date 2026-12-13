# Setup (local development)

## Requirements

- PHP 8.2 or newer with the `pdo_sqlite`, `mbstring`, `openssl` and `fileinfo` extensions
- Composer 2
- Node.js 20 or newer and npm

## First run

```bash
composer run setup          # composer install, .env, app key, SQLite file, migrations, npm install, npm run build
php artisan migrate --seed  # loads the demo data (categories, projects, plans, accounts)
composer run dev            # web server, queue worker and Vite together
```

Open http://127.0.0.1:8000. The root URL sends guests to `/login`.

To start again from a clean demo state at any time:

```bash
php artisan migrate:fresh --seed
```

## Demo accounts

All demo accounts use the password `password`.

| E-mail | Role | Notes |
|---|---|---|
| `investor@rem.test` | Investor | Филип Филиповски, 200.000 € plan (+27.2% simulated), anonymous, plan submitted |
| `ana@rem.test` | Investor | Ана Стојанова, public profile, plan already reviewed |
| `marko@rem.test` | Investor | Марко Николов, plan submitted |
| `elena@rem.test` | Investor | Елена Петрова, English interface, no plan yet (shows the empty state) |
| `admin@rem.test` | Admin | REM administrator, opens `/admin` |

There is no public registration. New investors are created by an admin (see [admin-guide.md](admin-guide.md)).

## Useful settings (`.env`)

| Key | Default | Meaning |
|---|---|---|
| `APP_LOCALE` | `mk` | Default language for guests. Signed-in users keep their own choice in `users.locale`. |
| `PORTAL_DEMO` | `true` | Every demo label at once: the "ДЕМО" chip above each page title, the footer line, the demo note in the Analytics methodology and the "(demo data)" on the figure tags. `false` removes all of them. |
| `MAIL_MAILER` | `log` | Password-reset e-mails are written to `storage/logs/laravel.log` locally. |
| `QUEUE_CONNECTION` | `database` | Reset e-mails are queued; `composer run dev` runs the worker. |

## Tests and build

```bash
php artisan test   # feature and unit tests (uses an in-memory SQLite database)
npm run build      # production assets in public/build
```

`Model::preventLazyLoading()` is on outside production, so a page with an N+1 query fails its test instead of slowing down quietly.

## Notes for Windows / XAMPP

`composer run dev` does not start `php artisan pail` (the log viewer), because Pail needs the `pcntl` extension, which PHP on Windows does not have. Read `storage/logs/laravel.log` instead.
