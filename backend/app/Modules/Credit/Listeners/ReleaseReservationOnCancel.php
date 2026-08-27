<?php

declare(strict_types=1);

namespace Modules\Credit\Listeners;

use Modules\Credit\Application\ReleaseReservation;
use Modules\Ordering\Events\OrderCancelled;

final class ReleaseReservationOnCancel
{
    public function __construct(private readonly ReleaseReservation $release) {}

    public function handle(OrderCancelled $event): void
    {
        ($this->release)($event->dealer, $event->total, $event->order);
    }
}
