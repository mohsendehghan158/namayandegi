<?php

declare(strict_types=1);

namespace Modules\Pricing;

use Modules\Pricing\Application\Ports\PriceListRepository;
use Modules\Pricing\Application\Ports\RuleRepository;
use Modules\Pricing\Application\QuotePrice;
use Modules\Pricing\Contracts\PriceService;
use Modules\Pricing\Infrastructure\Eloquent\DbPriceListRepository;
use Modules\Pricing\Infrastructure\Eloquent\DbRuleRepository;
use Modules\Shared\Support\ModuleServiceProvider;

final class PricingServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(PriceListRepository::class, DbPriceListRepository::class);
        $this->app->bind(RuleRepository::class, DbRuleRepository::class);

        // تنها پیاده‌سازی PriceService. اگر روزی مسیر دومی برای محاسبهٔ قیمت
        // ساخته شود، تست PriceParityTest می‌شکند — عمداً.
        $this->app->bind(PriceService::class, QuotePrice::class);
    }
}
