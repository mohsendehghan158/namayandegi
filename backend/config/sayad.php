<?php

declare(strict_types=1);

return [
    'enabled' => (bool) env('SAYAD_ENABLED', false),
    'base_url' => env('SAYAD_BASE_URL', ''),
    'token' => env('SAYAD_TOKEN', ''),
    'timeout' => (int) env('SAYAD_TIMEOUT', 15),
];
