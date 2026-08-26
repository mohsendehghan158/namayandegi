<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Illuminate\Support\Facades\DB;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Domain\LedgerKind;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/** سفارش لغو شد یا تحویل شد؛ رزرو باید برگردد. */
final class ReleaseReservation
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(DealerId $dealer, Money $amount, OrderId $order): void
    {
        DB::transaction(function () use ($dealer, $amount, $order): void {
            $this->accounts->lockForUpdate($dealer);

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::ReservationRelease,
                delta: $amount,
                meta: ['order_id' => $order->value],
            );
        });
    }
}
