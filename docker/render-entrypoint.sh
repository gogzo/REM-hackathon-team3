#!/bin/sh
# Starts the app on Render: listen on $PORT, create the schema, migrate, seed once, run Apache.
set -e
PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Runtime storage and bootstrap caches live in /tmp.
mkdir -p /tmp/storage/framework/cache /tmp/storage/framework/sessions /tmp/storage/framework/views /tmp/storage/logs /tmp/storage/app/public /tmp/bootstrap/cache
chmod -R 777 /tmp/storage /tmp/bootstrap

if [ -z "$APP_KEY" ]; then echo "APP_KEY is not set"; exit 1; fi

# One Postgres database can host both sites: each site lives in its own schema (DB_SCHEMA).
if [ -n "$DB_SCHEMA" ]; then
  php artisan tinker --execute='DB::statement("CREATE SCHEMA IF NOT EXISTS \"".env("DB_SCHEMA")."\"");' >/dev/null
fi

php artisan migrate --force

USERS=$(php artisan tinker --execute='echo "COUNT=".DB::table("users")->count();' | grep -o 'COUNT=[0-9]*' | tail -1)
if [ "$USERS" = "COUNT=0" ]; then
  echo "Empty database: seeding"
  php artisan db:seed --force
fi

php artisan storage:link --force >/dev/null 2>&1 || true
chown -R www-data:www-data /tmp/storage /tmp/bootstrap 2>/dev/null || true
chmod -R 777 /tmp/storage /tmp/bootstrap
exec apache2-foreground
