<?php

declare(strict_types=1);

/*
 * CORS فقط وقتی وارد بازی می‌شود که فرانت روی دامنهٔ دیگری سرو شود.
 * در توسعه Next.js مسیر /api را proxy می‌کند و مرورگر همه‌چیز را
 * same-origin می‌بیند — آنجا این فایل بی‌اثر است.
 *
 * supports_credentials اجباری است: احراز هویت با کوکی نشست انجام می‌شود،
 * نه با توکن. و کوکی بدون آن روی درخواست cross-origin فرستاده نمی‌شود.
 * به همین دلیل allowed_origins هم نمی‌تواند '*' باشد.
 */

$frontend = env('FRONTEND_URL', 'http://localhost:3000');

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(
        array_map(trim(...), explode(',', (string) $frontend)),
    )),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    // کلاینت باید بتواند بفهمد پاسخ، بازپخشِ یک کلید یکتاست یا اجرای تازه.
    'exposed_headers' => ['Idempotent-Replay'],

    'max_age' => 0,

    'supports_credentials' => true,

];
