<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

use DateTimeImmutable;
use Modules\Shared\Domain\Money;

final readonly class ChequeInquiry
{
    public function __construct(
        public string $sayadId,
        public Money $amount,
        public DateTimeImmutable $dueAt,
        public string $drawerName,
        public string $bankName,
        public bool $blocked,
    ) {}
}
