<?php

declare(strict_types=1);

namespace Modules\Rebate\Listeners;

use Modules\Ordering\Events\OrderDelivered;
use Modules\Rebate\Application\AccrueRebate;

final class AccrueRebateOnDelivery
{
    public function __construct(private readonly AccrueRebate $accrue) {}

    public function handle(OrderDelivered $event): void
    {
        ($this->accrue)($event->dealer, $event->total, $event->order);
    }
}
