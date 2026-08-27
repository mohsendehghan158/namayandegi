<?php

declare(strict_types=1);

namespace Modules\DealerNetwork;

use Illuminate\Support\Facades\Route;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\DealerNetwork\Http\Middleware\BindDealerContext;
use Modules\DealerNetwork\Http\Middleware\EnsureStaff;
use Modules\DealerNetwork\Infrastructure\EloquentDealerDirectory;
use Modules\Shared\Support\ModuleServiceProvider;

final class DealerNetworkServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->scoped(DealerDirectory::class, EloquentDealerDirectory::class);
    }

    protected function subscribe(): void
    {
        Route::aliasMiddleware('dealer.context', BindDealerContext::class);
        Route::aliasMiddleware('staff', EnsureStaff::class);
    }
}
