<?php

declare(strict_types=1);

namespace Modules\Fulfillment;

use Illuminate\Console\Scheduling\Schedule;
use Modules\Fulfillment\Console\ReleaseExpiredReservations;
use Modules\Shared\Support\ModuleServiceProvider;

final class FulfillmentServiceProvider extends ModuleServiceProvider
{
    protected function subscribe(): void
    {
        if (! $this->app->runningInConsole()) {
            return;
        }

        $this->commands([ReleaseExpiredReservations::class]);

        $this->app->booted(function (): void {
            $this->app->make(Schedule::class)
                ->command('fulfillment:release-expired')
                ->everyFifteenMinutes();
        });
    }
}
