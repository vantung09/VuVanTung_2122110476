#!/bin/sh
set -eu

mkdir -p /tmp/storage/app/public \
    /tmp/storage/framework/cache/data \
    /tmp/storage/framework/sessions \
    /tmp/storage/framework/views \
    /tmp/storage/logs

chmod -R 0777 /tmp/storage 2>/dev/null || true

if [ -z "${APP_KEY:-}" ]; then
    export APP_KEY="base64:$(php -r 'echo base64_encode(hash("sha256", (string) (getenv("VERCEL_PROJECT_ID") ?: "tung-flower-vercel-v1"), true));')"
fi

if [ -n "${DATABASE_URL:-}" ] || [ -n "${POSTGRES_URL:-}" ] || [ -n "${DB_URL:-}" ]; then
    export DB_CONNECTION="${DB_CONNECTION:-pgsql}"
    php artisan migrate --force
    if [ "$(php -r 'require "/app/vendor/autoload.php"; $app = require "/app/bootstrap/app.php"; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo \Illuminate\Support\Facades\Schema::hasTable("bouquets") ? \App\Models\Bouquet::count() : 0;' 2>/dev/null || echo 0)" = "0" ]; then
        php artisan db:seed --force
    fi
else
    export DB_CONNECTION="${DB_CONNECTION:-sqlite}"
    export DB_DATABASE="${DB_DATABASE:-/tmp/database.sqlite}"
    mkdir -p "$(dirname "$DB_DATABASE")"
    if [ ! -s "$DB_DATABASE" ]; then
        if [ -f /app/database/database.seed.sqlite ]; then
            cp /app/database/database.seed.sqlite "$DB_DATABASE"
        else
            touch "$DB_DATABASE"
        fi
    fi
    chmod 0666 "$DB_DATABASE" 2>/dev/null || true
    if [ ! -f /app/database/database.seed.sqlite ]; then
        php artisan migrate --force
        php artisan db:seed --force
    fi
fi

exec frankenphp run --config /etc/caddy/Caddyfile

