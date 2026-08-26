<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Illuminate\Support\Facades\DB;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Domain\LedgerKind;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * فاکتور صادر شد: رزرو آزاد و همان مبلغ به‌عنوان بدهی فاکتور ثبت می‌شود.
 * مصرف اعتبار تغییری نمی‌کند؛ فقط جنسش عوض می‌شود — و دفتر همین را نشان می‌دهد.
 */
final class ConvertReservationToInvoice
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(DealerId $dealer, Money $amount, OrderId $order, InvoiceId $invoice): void
    {
        DB::transaction(function () use ($dealer, $amount, $order, $invoice): void {
            $this->accounts->lockForUpdate($dealer);

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::ReservationRelease,
                delta: $amount,
                meta: ['order_id' => $order->value, 'invoice_id' => $invoice->value],
            );

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::InvoicePosted,
                delta: $amount->negated(),
                meta: ['order_id' => $order->value, 'invoice_id' => $invoice->value],
            );
        });
    }
}
