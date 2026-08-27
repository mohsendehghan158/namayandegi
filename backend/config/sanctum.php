<?php

declare(strict_types=1);

use Laravel\Sanctum\Sanctum;

/*
 * پرتال و پنل هر دو «دامنهٔ باحالت» هستند: کوکی نشست + محافظت CSRF،
 * همان چیزی که bootstrap/app.php با statefulApi() فعال کرده است.
 * توکن شخصی فقط برای یکپارچگی‌های ماشینی می‌ماند.
 *
 * اگر SANCTUM_STATEFUL_DOMAINS تنظیم شده باشد، همان حرف آخر را می‌زند.
 * وگرنه از FRONTEND_URL و آدرس خود برنامه ساخته می‌شود.
 */

$hostOf = static function (?string $url): ?string {
    if ($url === null || $url === '') {
        return null;
    }

    $parts = parse_url($url);
    $host = $parts['host'] ?? null;

    if ($host === null) {
        return null;
    }

    return isset($parts['port']) ? $host.':'.$parts['port'] : $host;
};

$defaults = array_filter([
    'localhost',
    'localhost:3000',
    '127.0.0.1',
    '127.0.0.1:3000',
    '::1',
    Sanctum::currentApplicationUrlWithPort(),
    $hostOf(env('FRONTEND_URL')),
]);

return [

    'stateful' => array_values(array_unique(array_filter(array_map(
        trim(...),
        explode(',', (string) env('SANCTUM_STATEFUL_DOMAINS', implode(',', $defaults))),
    )))),

    'guard' => ['web'],

    'expiration' => null,

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
        'encrypt_cookies' => Illuminate\Cookie\Middleware\EncryptCookies::class,
        'validate_csrf_token' => Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ],

];
