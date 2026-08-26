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

    /**
     * رزرو آزاد و بدهی فاکتور ثبت می‌شود.
     *
     * دو مبلغ جدا می‌گیرد چون یکی نیستند: رزرو روی مبلغ سفارش انجام شده
     * ولی فاکتور مالیات بر ارزش افزوده هم دارد. اگر مبلغ فاکتور آزاد شود،
     * رزرو منفی می‌شود — چیزی که در تست دودی روی سرور واقعی دیده شد.
     */
    public function convertReservationToInvoice(
        DealerId $dealer,
        Money $reserved,
        Money $invoiced,
        OrderId $order,
        InvoiceId $invoice,
    ): void;

    public function recordPayment(DealerId $dealer, Money $amount, InvoiceId $invoice): void;

    public function snapshot(DealerId $dealer): CreditSnapshot;
}
