<?php

declare(strict_types=1);

namespace Modules\Notification\Listeners;

use Modules\Notification\Contracts\Notifier;
use Modules\Ordering\Contracts\OrderReader;
use Modules\Ordering\Events\OrderDelivered;
use Modules\Ordering\Events\OrderPlaced;

final class NotifyOnOrderEvents
{
    public function __construct(
        private readonly Notifier $notifier,
        private readonly OrderReader $orders,
    ) {}

    public function handlePlaced(OrderPlaced $event): void
    {
        $summary = $this->orders->summary($event->order);

        $this->notifier->notifyDealer(
            $event->dealer,
            $event->creditBlocked ? 'order.credit_blocked' : 'order.placed',
            ['number' => $summary->number, 'total' => $event->total->rials, 'reason' => 'کنترل اعتبار'],
        );
    }

    public function handleDelivered(OrderDelivered $event): void
    {
        $this->notifier->notifyDealer($event->dealer, 'order.delivered', [
            'number' => $this->orders->summary($event->order)->number,
        ]);
    }
}
