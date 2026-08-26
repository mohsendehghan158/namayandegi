<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Illuminate\Support\Facades\Event;
use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Domain\OrderStateMachine;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Events\OrderStatusChanged;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\UserId;

/** تنها راه تغییر وضعیت سفارش. جدول گذارها در دامنه است، اینجا فقط اجرا می‌شود. */
final class TransitionOrder
{
    public function __construct(
        private readonly Orders $orders,
        private readonly OrderStateMachine $machine,
    ) {}

    public function __invoke(OrderId $order, OrderStatus $to, ?UserId $actor, ?string $reason): void
    {
        $from = $this->orders->statusOf($order);

        $this->machine->assert($from, $to);

        $this->orders->changeStatus($order, $to, $actor, $reason);

        Event::dispatch(new OrderStatusChanged($order, $from, $to, $actor));
    }
}
