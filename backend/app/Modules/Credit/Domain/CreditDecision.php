<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

use LogicException;
use Modules\Shared\Domain\Money;

final readonly class CreditDecision
{
    private function __construct(
        public bool $approved,
        public ?BlockReason $reason = null,
        public ?Money $shortfall = null,
    ) {}

    public static function approved(): self
    {
        return new self(true);
    }

    public static function blocked(BlockReason $reason, ?Money $shortfall = null): self
    {
        return new self(false, $reason, $shortfall);
    }

    public function isBlocked(): bool
    {
        return ! $this->approved;
    }

    public function reason(): BlockReason
    {
        return $this->reason ?? throw new LogicException('تصمیم تأییدشده دلیل بلاک ندارد.');
    }
}
