<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (
            $this->app->environment('production')
            && (
                getenv('VERCEL') !== false
                || getenv('VERCEL_ENV') !== false
                || str_starts_with((string) config('app.url'), 'https://')
                || str_contains((string) request()->getHost(), 'vercel.app')
            )
        ) {
            URL::forceScheme('https');
        }

        if (! $this->app->runningUnitTests() && config('database.default') === 'sqlite') {
            $database = (string) config('database.connections.sqlite.database');
            $seedDatabase = database_path('database.seed.sqlite');
            if (
                $database !== ''
                && $database !== ':memory:'
                && (! file_exists($database) || filesize($database) === 0)
                && file_exists($seedDatabase)
            ) {
                $dir = dirname($database);
                if (! is_dir($dir)) {
                    @mkdir($dir, 0777, true);
                }
                @copy($seedDatabase, $database);
            }
        }
    }
}
