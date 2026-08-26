<?php

declare(strict_types=1);

namespace Modules\Credit;

use Illuminate\Support\Facades\Event;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Application\PublishedCreditService;
use Modules\Credit\Contracts\CreditService;
use Modules\Credit\Infrastructure\EloquentCreditAccounts;
use Modules\Credit\Listeners\ReleaseReservationOnCancel;
use Modules\Ordering\Events\OrderCancelled;
use Modules\Shared\Support\ModuleServiceProvider;

final class CreditServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(CreditAccounts::class, EloquentCreditAccounts::class);
        $this->app->bind(CreditService::class, PublishedCreditService::class);
    }

    protected function subscribe(): void
    {
        Event::listen(OrderCancelled::class, ReleaseReservationOnCancel::class);
    }
}
