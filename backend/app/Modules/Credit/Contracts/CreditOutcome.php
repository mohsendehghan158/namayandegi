<?php

declare(strict_types=1);

namespace Modules\Credit\Contracts;

use Modules\Shared\Domain\Money;

final readonly class CreditOutcome
{
    public function __construct(
        public bool $approved,
        public ?string $reasonCode = null,
        public ?string $reasonLabel = null,
        public ?Money $shortfall = null,
    ) {}

    public function isBlocked(): bool
    {
        return ! $this->approved;
    }
}
