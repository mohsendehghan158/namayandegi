<?php

declare(strict_types=1);

return [
    // تا وقتی خاموش است، بدل درون‌حافظه‌ای جای سامانه را می‌گیرد.
    'enabled' => (bool) env('MODIAN_ENABLED', false),
    'base_url' => env('MODIAN_BASE_URL', 'https://tp.tax.gov.ir'),
    'token' => env('MODIAN_TOKEN', ''),
    'economic_code' => env('MODIAN_ECONOMIC_CODE', ''),
    'timeout' => (int) env('MODIAN_TIMEOUT', 20),
];
