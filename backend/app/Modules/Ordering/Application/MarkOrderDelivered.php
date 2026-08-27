<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Events\OrderDelivered;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\UserId;

final class MarkOrderDelivered
{
    public function __construct(
        private readonly Orders $orders,
        private readonly TransitionOrder $transition,
    ) {}

    public function __invoke(OrderId $order, UserId $actor): void
    {
        DB::transaction(function () use ($order, $actor): void {
            $dealer = $this->orders->dealerOf($order);
            $total = $this->orders->totalOf($order);

            ($this->transition)($order, OrderStatus::Delivered, $actor, null);

            Event::dispatch(new OrderDelivered($order, $dealer, $total));
        });
    }
}
