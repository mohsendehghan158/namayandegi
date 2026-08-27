<?php

declare(strict_types=1);

namespace Modules\Quota\Domain;

use DateTimeImmutable;

/**
 * دورهٔ سهمیه به‌صورت یک کلید مرتب‌شدنی (۲۰۲۶-Q۱ / ۲۰۲۶-۰۳).
 *
 * ذخیرهٔ کلید به‌جای تاریخ جلالی رشته‌ای عمدی است: بازه‌گیری و مرتب‌سازی
 * روی رشتهٔ جلالی می‌شکند.
 */
enum QuotaPeriod: string
{
    case Monthly = 'monthly';
    case Quarterly = 'quarterly';
    case Yearly = 'yearly';

    public function keyFor(DateTimeImmutable $at): string
    {
        return match ($this) {
            self::Monthly => $at->format('Y-m'),
            self::Quarterly => $at->format('Y').'-Q'.(int) ceil(((int) $at->format('n')) / 3),
            self::Yearly => $at->format('Y'),
        };
    }
}
