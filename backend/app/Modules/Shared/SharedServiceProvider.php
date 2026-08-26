<?php

declare(strict_types=1);

namespace Modules\Shared;

use Illuminate\Support\Facades\Route;
use Modules\Shared\Domain\Clock;
use Modules\Shared\Http\Middleware\EnsureIdempotency;
use Modules\Shared\Infrastructure\SystemClock;
use Modules\Shared\Support\DealerContext;
use Modules\Shared\Support\ModuleServiceProvider;

final class SharedServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->singleton(Clock::class, SystemClock::class);

        // یک زمینه به‌ازای هر درخواست — نه یک singleton سراسری که بین
        // درخواست‌های صف و وب نشت کند.
        $this->app->scoped(DealerContext::class, fn () => new DealerContext);
    }

    protected function subscribe(): void
    {
        Route::aliasMiddleware('idempotency', EnsureIdempotency::class);
    }
}
