<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Events\OrderCancelled;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

/**
 * لغو سفارش. مثل آزادسازی بلاک، دلیل پارامتر اجباری است — لغو سفارش
 * اعتبار و سهمیه را برمی‌گرداند و بدون دلیل، ممیزی‌اش بی‌معناست.
 */
final class CancelOrder
{
    public function __construct(
        private readonly Orders $orders,
        private readonly TransitionOrder $transition,
    ) {}

    public function __invoke(OrderId $order, Reason $reason, UserId $actor): void
    {
        DB::transaction(function () use ($order, $reason, $actor): void {
            $dealer = $this->orders->dealerOf($order);
            $total = $this->orders->totalOf($order);
            $lines = $this->orders->linesOf($order);
            $held = $this->orders->statusOf($order)->holdsReservation();

            ($this->transition)($order, OrderStatus::Cancelled, $actor, $reason->text);

            if ($held) {
                Event::dispatch(new OrderCancelled($order, $dealer, $total, $reason, $lines));
            }
        });
    }
}
