<?php

declare(strict_types=1);

namespace Modules\Quota\Listeners;

use Modules\Ordering\Events\OrderCancelled;
use Modules\Quota\Contracts\QuotaService;

final class ReleaseQuotaOnCancel
{
    public function __construct(private readonly QuotaService $quotas) {}

    public function handle(OrderCancelled $event): void
    {
        foreach ($event->lines as $line) {
            $this->quotas->release($event->dealer, $line->product, $line->quantity, $event->order);
        }
    }
}
