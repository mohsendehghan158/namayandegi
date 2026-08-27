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
 * فاکتور صادر شد: رزرو آزاد و بدهی فاکتور ثبت می‌شود.
 *
 * دو مبلغ جدا هستند و باید هم بمانند. رزرو روی مبلغ سفارش انجام شده و
 * فاکتور مالیات بر ارزش افزوده هم دارد؛ اگر مبلغ فاکتور آزاد شود، ستون
 * رزرو منفی می‌شود و گزارش «رزرو جاری» بی‌معنا. تفاوت این دو — یعنی
 * مالیات — به‌درستی به بدهی اضافه می‌شود و مصرف اعتبار را بالا می‌برد.
 */
final class ConvertReservationToInvoice
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(
        DealerId $dealer,
        Money $reserved,
        Money $invoiced,
        OrderId $order,
        InvoiceId $invoice,
    ): void {
        DB::transaction(function () use ($dealer, $reserved, $invoiced, $order, $invoice): void {
            $this->accounts->lockForUpdate($dealer);

            $meta = ['order_id' => $order->value, 'invoice_id' => $invoice->value];

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::ReservationRelease,
                delta: $reserved,
                meta: $meta,
            );

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::InvoicePosted,
                delta: $invoiced->negated(),
                meta: $meta + ['vat' => $invoiced->minus($reserved)->rials],
            );
        });
    }
}
