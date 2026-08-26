<?php

declare(strict_types=1);

namespace Modules\Rebate\Domain;

use InvalidArgumentException;
use Modules\Shared\Domain\Money;

final readonly class RebateTier
{
    public function __construct(
        public string $label,
        public Money $fromVolume,
        public float $percent,
    ) {
        if ($percent < 0.0 || $percent > 100.0) {
            throw new InvalidArgumentException('نرخ پاداش باید بین ۰ و ۱۰۰ باشد.');
        }

        if ($fromVolume->isNegative()) {
            throw new InvalidArgumentException('آستانهٔ پله نمی‌تواند منفی باشد.');
        }
    }
}
