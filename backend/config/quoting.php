<?php

declare(strict_types=1);

return [
    // کف قیمت مجاز = بهای تمام‌شده ÷ (۱ − این درصد ÷ ۱۰۰)
    'min_margin_percent' => (float) env('QUOTING_MIN_MARGIN_PERCENT', 12.0),
];
