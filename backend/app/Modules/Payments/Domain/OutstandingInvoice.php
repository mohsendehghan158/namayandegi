<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

use DateTimeImmutable;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;

final readonly class OutstandingInvoice
{
    public function __construct(
        public InvoiceId $invoice,
        public string $number,
        public DateTimeImmutable $dueAt,
        public Money $outstanding,
    ) {}
}
