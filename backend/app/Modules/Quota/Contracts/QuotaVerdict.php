<?php

declare(strict_types=1);

namespace Modules\Quota\Contracts;

final readonly class QuotaVerdict
{
    public function __construct(
        public bool $allowed,
        public bool $requiresApproval,
        public ?int $remaining,
        public int $shortfall,
    ) {}

    /** null یعنی این کالا اصلاً سهمیه‌بندی نشده است. */
    public function isUnlimited(): bool
    {
        return $this->remaining === null;
    }
}
