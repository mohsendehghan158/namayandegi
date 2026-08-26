<?php

declare(strict_types=1);

namespace Modules\Pricing\Application\Ports;

use Modules\Pricing\Domain\PricingContext;
use Modules\Shared\Domain\Money;

interface PriceListRepository
{
    /** قیمت پایه، پیش از هر قاعده‌ای. null یعنی کالا در لیست قیمت فعال نیست. */
    public function listPriceFor(PricingContext $ctx): ?Money;
}
