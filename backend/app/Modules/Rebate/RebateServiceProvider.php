<?php

declare(strict_types=1);

namespace Modules\Rebate;

use Illuminate\Support\Facades\Event;
use Modules\Ordering\Events\OrderDelivered;
use Modules\Rebate\Application\Ports\RebateLedger;
use Modules\Rebate\Infrastructure\EloquentRebateLedger;
use Modules\Rebate\Listeners\AccrueRebateOnDelivery;
use Modules\Shared\Support\ModuleServiceProvider;

final class RebateServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(RebateLedger::class, EloquentRebateLedger::class);
    }

    protected function subscribe(): void
    {
        // Ordering از وجود پاداش بی‌خبر است.
        Event::listen(OrderDelivered::class, AccrueRebateOnDelivery::class);
    }
}
