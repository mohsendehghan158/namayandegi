<?php

declare(strict_types=1);

namespace Modules\Pricing\Application\Ports;

use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;

interface RuleRepository
{
    /**
     * قواعد فعال. صافی‌کردن نهایی کار خودِ matches() است؛ این متد فقط
     * قواعد بی‌ربط را از دیتابیس نمی‌آورد.
     *
     * @return list<PricingRule>
     */
    public function activeRules(PricingContext $ctx): array;
}
