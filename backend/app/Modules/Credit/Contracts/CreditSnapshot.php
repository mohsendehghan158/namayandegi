<?php

declare(strict_types=1);

namespace Modules\Credit\Contracts;

use Modules\Shared\Domain\Money;

final readonly class CreditSnapshot
{
    public function __construct(
        public Money $limit,
        public Money $reserved,
        public Money $invoiced,
        public Money $overdue,
        public Money $free,
        public float $utilizationPercent,
        public bool $blocked,
    ) {}
}
