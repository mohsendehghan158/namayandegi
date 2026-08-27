<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;

final readonly class Allocation
{
    public function __construct(
        public InvoiceId $invoice,
        public Money $amount,
    ) {}
}
