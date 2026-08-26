<?php

declare(strict_types=1);

namespace Modules\Quota\Domain;

use InvalidArgumentException;

final readonly class QuotaAllocation
{
    public function __construct(
        public int $allocated,
        public int $consumed,
        public ExhaustionBehaviour $behaviour,
    ) {
        if ($allocated < 0 || $consumed < 0) {
            throw new InvalidArgumentException('سهمیه و مصرف نمی‌توانند منفی باشند.');
        }
    }

    public function remaining(): int
    {
        return max(0, $this->allocated - $this->consumed);
    }

    public function isExhausted(): bool
    {
        return $this->consumed >= $this->allocated;
    }

    public function consumedPercent(): float
    {
        if ($this->allocated === 0) {
            return 100.0;
        }

        return round($this->consumed / $this->allocated * 100, 2);
    }
}
