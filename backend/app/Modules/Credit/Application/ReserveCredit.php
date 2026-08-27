<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Domain\CreditDecision;
use Modules\Credit\Domain\CreditPolicy;
use Modules\Credit\Domain\LedgerKind;
use Modules\Credit\Events\CreditBlocked;
use Modules\Credit\Events\CreditReserved;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * رزرو اعتبار بابت یک سفارش.
 *
 * کل تصمیم داخل یک تراکنش و روی ردیف قفل‌شده گرفته می‌شود. اگر خواندن مانده
 * بیرون قفل باشد، دو سفارش هم‌زمان از یک نمایندگی هر دو رد می‌شوند و
 * سقف عملاً وجود ندارد — باگی که تست‌های معمولی هرگز نشانش نمی‌دهند.
 */
final class ReserveCredit
{
    public function __construct(
        private readonly CreditAccounts $accounts,
        private readonly DealerDirectory $dealers,
        private readonly CreditPolicy $policy,
    ) {}

    public function __invoke(DealerId $dealer, Money $amount, OrderId $order): CreditDecision
    {
        $suspended = ! $this->dealers->profile($dealer)->isActive();

        $decision = DB::transaction(function () use ($dealer, $amount, $order, $suspended): CreditDecision {
            $state = $this->accounts->lockForUpdate($dealer);

            $decision = $this->policy->decideReservation(
                position: $state->position,
                amount: $amount,
                dealerSuspended: $suspended,
                manuallyBlocked: $state->manuallyBlocked,
            );

            if ($decision->isBlocked()) {
                return $decision;
            }

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::Reservation,
                delta: $amount->negated(),
                meta: ['order_id' => $order->value],
            );

            return $decision;
        });

        Event::dispatch($decision->isBlocked()
            ? new CreditBlocked($dealer, $order, $amount, $decision->reason(), $decision->shortfall)
            : new CreditReserved($dealer, $order, $amount));

        return $decision;
    }
}
