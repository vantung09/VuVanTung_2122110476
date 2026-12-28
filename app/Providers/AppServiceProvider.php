<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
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
        // Named limiters keep separate counters: an unnamed `throttle:x,y` keys only on the client IP,
        // so stacking two of them on one route makes every API call count against the stricter limit.
        RateLimiter::for('api-v1', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));
        RateLimiter::for('api-v1-auth', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
        // Mỗi IP đặt tối đa 10 đơn/phút: chặn công cụ đặt đơn ảo làm hết tồn kho.
        RateLimiter::for('api-v1-orders', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
        // Yêu cầu OTP: tối đa 5 lần/phút mỗi tài khoản, chặn dò mật khẩu hiện tại.
        RateLimiter::for('api-v1-otp', fn (Request $request) => Limit::perMinute(5)->by($request->user()?->id ?: $request->ip()));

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
