<?php

declare(strict_types=1);

namespace Modules\Quota\Domain;

final readonly class QuotaDecision
{
    private function __construct(
        public bool $allowed,
        public bool $requiresApproval,
        public int $remaining,
        public int $shortfall,
    ) {}

    public static function allowed(int $remaining): self
    {
        return new self(true, false, $remaining, 0);
    }

    public static function needsApproval(int $remaining, int $shortfall): self
    {
        return new self(true, true, $remaining, $shortfall);
    }

    public static function blocked(int $remaining, int $shortfall): self
    {
        return new self(false, false, $remaining, $shortfall);
    }
}
