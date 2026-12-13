# Deployment on a VPS

This guide assumes Ubuntu 24.04 with nginx and PHP-FPM. Adjust package names for other systems.

## 1. Server packages

```bash
sudo apt install nginx php8.3-fpm php8.3-cli php8.3-mbstring php8.3-xml php8.3-curl \
    php8.3-sqlite3 php8.3-mysql php8.3-bcmath php8.3-zip unzip git supervisor certbot python3-certbot-nginx
# Composer: https://getcomposer.org/download/   Node.js 20+: https://nodejs.org/
```

PHP 8.2 or newer is required.

## 2. Code and dependencies

```bash
cd /var/www
sudo git clone <repository-url> rem-invest
cd rem-invest
composer install --no-dev --optimize-autoloader
npm ci && npm run build
cp .env.example .env && php artisan key:generate
```

## 3. Production `.env`

```dotenv
APP_NAME="REM INVEST"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://portal.example.com
APP_LOCALE=mk

PORTAL_DEMO=false            # true only while the portal shows demo figures

DB_CONNECTION=mysql          # or pgsql; SQLite also works for a small single-server install
DB_HOST=127.0.0.1
DB_DATABASE=rem_invest
DB_USERNAME=rem_invest
DB_PASSWORD=<strong password>

SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
SESSION_ENCRYPT=true

QUEUE_CONNECTION=database
MAIL_MAILER=smtp
MAIL_HOST=<smtp host>
MAIL_PORT=587
MAIL_USERNAME=<user>
MAIL_PASSWORD=<password>
MAIL_FROM_ADDRESS=portal@example.com
MAIL_FROM_NAME="REM INVEST"

LOG_LEVEL=warning
```

With `APP_ENV=production` the app forces `https://` URLs and sends `Strict-Transport-Security`.

## 4. Database

```bash
php artisan migrate --force
```

**Do not run the demo seeders in production.** They create accounts with the password `password`. Create the first admin from the command line instead:

```bash
php artisan tinker
>>> $u = new App\Models\User(['name' => 'REM Admin', 'email' => 'admin@example.com', 'password' => '<strong password>']);
>>> $u->role = App\Enums\Role::Admin; $u->save();
```

Then add categories, projects and investors from `/admin`.

## 5. Caches and permissions

```bash
php artisan optimize        # config, routes, events and views cached in one go
sudo chown -R www-data:www-data storage bootstrap/cache
```

Run `php artisan optimize` again after every deployment (and after any `.env` change). Keep PHP's OPcache on
(it is on by default in `php8.3-fpm`): without it every request compiles the framework again and pages answer
several times slower. `php artisan serve` is for development only: it handles one request at a time.

## 6. nginx

```nginx
server {
    listen 80;
    server_name portal.example.com;
    root /var/www/rem-invest/public;
    index index.php;

    # Compress text: page data (JSON), scripts, styles, SVG. Fonts are already compressed (woff2).
    gzip on;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_vary on;
    gzip_proxied any;
    gzip_types application/json application/javascript text/css image/svg+xml text/plain;

    # Built assets have a content hash in their name, so the browser may keep them for a year.
    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }

    location ~ /\.(?!well-known) { deny all; }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d portal.example.com   # HTTPS certificate and redirect from http
```

## 7. Queue worker (mail)

Password-reset e-mails are queued. Keep a worker running with Supervisor, `/etc/supervisor/conf.d/rem-invest.conf`:

```ini
[program:rem-invest-queue]
command=php /var/www/rem-invest/artisan queue:work --sleep=3 --tries=3 --max-time=3600
user=www-data
autostart=true
autorestart=true
stopwaitsecs=3600
stdout_logfile=/var/www/rem-invest/storage/logs/queue.log
```

```bash
sudo supervisorctl reread && sudo supervisorctl update
```

## 8. Updating

```bash
php artisan down
git pull
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan queue:restart
php artisan up
```

## 9. Backups

Back up the database daily (for SQLite, copy `database/database.sqlite`; for MySQL use `mysqldump`) and keep `.env` in a password manager. The `audit_logs` table is the record of every admin change and plan submission, so include it in backups.
