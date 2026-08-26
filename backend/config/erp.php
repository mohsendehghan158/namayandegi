<?php

declare(strict_types=1);

return [
    'enabled' => (bool) env('ERP_ENABLED', false),
    'base_url' => env('ERP_BASE_URL', ''),
    'token' => env('ERP_TOKEN', ''),
    'timeout' => (int) env('ERP_TIMEOUT', 60),
];
