<?php

declare(strict_types=1);

namespace Modules\Quoting;

use Modules\Quoting\Application\Ports\QuoteCosts;
use Modules\Quoting\Application\Ports\Quotes;
use Modules\Quoting\Domain\PriceFloor;
use Modules\Quoting\Infrastructure\EloquentQuotes;
use Modules\Shared\Support\ModuleServiceProvider;

final class QuotingServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(Quotes::class, EloquentQuotes::class);
        $this->app->bind(QuoteCosts::class, EloquentQuotes::class);

        // حداقل حاشیهٔ مجاز، یک تصمیم کسب‌وکار است نه یک عدد در کد.
        $this->app->bind(PriceFloor::class, fn ($app) => new PriceFloor(
            (float) $app['config']->get('quoting.min_margin_percent'),
        ));
    }
}
