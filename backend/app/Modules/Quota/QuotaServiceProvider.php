<?php

declare(strict_types=1);

namespace Modules\Quota;

use Illuminate\Support\Facades\Event;
use Modules\Ordering\Events\OrderCancelled;
use Modules\Quota\Application\Ports\QuotaAllocations;
use Modules\Quota\Application\PublishedQuotaService;
use Modules\Quota\Contracts\QuotaService;
use Modules\Quota\Infrastructure\EloquentQuotaAllocations;
use Modules\Quota\Listeners\ReleaseQuotaOnCancel;
use Modules\Shared\Support\ModuleServiceProvider;

final class QuotaServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(QuotaAllocations::class, EloquentQuotaAllocations::class);
        $this->app->bind(QuotaService::class, PublishedQuotaService::class);
    }

    protected function subscribe(): void
    {
        Event::listen(OrderCancelled::class, ReleaseQuotaOnCancel::class);
    }
}
