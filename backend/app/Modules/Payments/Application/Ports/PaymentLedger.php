<?php

declare(strict_types=1);

namespace Modules\Payments\Application\Ports;

use Modules\Payments\Domain\AllocationPlan;
use Modules\Payments\Domain\OutstandingInvoice;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\PaymentId;

interface PaymentLedger
{
    /** @return list<OutstandingInvoice> */
    public function outstandingFor(DealerId $dealer): array;

    public function recordReceipt(DealerId $dealer, Money $amount, string $method, ?string $reference): PaymentId;

    public function applyPlan(PaymentId $payment, AllocationPlan $plan): void;
}
