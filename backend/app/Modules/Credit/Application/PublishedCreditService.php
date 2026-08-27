<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Contracts\CreditOutcome;
use Modules\Credit\Contracts\CreditService;
use Modules\Credit\Contracts\CreditSnapshot;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * لایهٔ نازک بین قرارداد منتشرشده و اکشن‌ها.
 *
 * وجودش برای این است که ماژول سفارش به کلاس‌های Application اعتبار
 * وابسته نشود؛ نه برای اینکه یک «سرویس چاق» بسازد — هیچ منطقی اینجا نیست.
 */
final class PublishedCreditService implements CreditService
{
    public function __construct(
        private readonly ReserveCredit $reserve,
        private readonly ReleaseReservation $release,
        private readonly ConvertReservationToInvoice $convert,
        private readonly RecordPayment $payment,
        private readonly CreditAccounts $accounts,
    ) {}

    public function reserve(DealerId $dealer, Money $amount, OrderId $order): CreditOutcome
    {
        $decision = ($this->reserve)($dealer, $amount, $order);

        if ($decision->approved) {
            return new CreditOutcome(true);
        }

        return new CreditOutcome(
            approved: false,
            reasonCode: $decision->reason()->value,
            reasonLabel: $decision->reason()->label(),
            shortfall: $decision->shortfall,
        );
    }

    public function releaseReservation(DealerId $dealer, Money $amount, OrderId $order): void
    {
        ($this->release)($dealer, $amount, $order);
    }

    public function convertReservationToInvoice(
        DealerId $dealer,
        Money $reserved,
        Money $invoiced,
        OrderId $order,
        InvoiceId $invoice,
    ): void {
        ($this->convert)($dealer, $reserved, $invoiced, $order, $invoice);
    }

    public function recordPayment(DealerId $dealer, Money $amount, InvoiceId $invoice): void
    {
        ($this->payment)($dealer, $amount, $invoice);
    }

    public function snapshot(DealerId $dealer): CreditSnapshot
    {
        $state = $this->accounts->read($dealer);
        $position = $state->position;

        return new CreditSnapshot(
            limit: $position->limit,
            reserved: $position->reserved,
            invoiced: $position->invoiced,
            overdue: $position->overdue,
            free: $position->free(),
            utilizationPercent: $position->utilizationPercent(),
            blocked: $state->manuallyBlocked,
        );
    }
}
