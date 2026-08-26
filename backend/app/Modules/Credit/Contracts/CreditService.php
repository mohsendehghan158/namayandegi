<?php

declare(strict_types=1);

namespace Modules\Credit\Contracts;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * قرارداد منتشرشدهٔ اعتبار. ماژول سفارش فقط این را می‌بیند.
 */
interface CreditService
{
    public function reserve(DealerId $dealer, Money $amount, OrderId $order): CreditOutcome;

    public function releaseReservation(DealerId $dealer, Money $amount, OrderId $order): void;

    public function convertReservationToInvoice(
        DealerId $dealer,
        Money $amount,
        OrderId $order,
        InvoiceId $invoice,
    ): void;

    public function snapshot(DealerId $dealer): CreditSnapshot;
}
