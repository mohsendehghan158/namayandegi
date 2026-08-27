<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain;

use Modules\Shared\Domain\Money;

/**
 * قلب سیستم. بدون Eloquent، بدون Facade، بدون بوت‌شدن لاراول.
 *
 * هر مسیری که قیمت نشان می‌دهد — کاتالوگ، سبد، شبیه‌ساز کارشناس، استعلام —
 * باید دقیقاً همین کلاس را صدا بزند. مسیر محاسباتی دوم یعنی روزی که کارشناس
 * با اطمینان عدد غلط به نماینده می‌گوید.
 */
final class PriceCalculator
{
    /** @param list<PricingRule> $rules */
    public function __construct(private array $rules) {}

    public function quote(Money $list, PricingContext $ctx): PriceQuote
    {
        $rules = $this->rules;
        usort($rules, fn (PricingRule $a, PricingRule $b) => $a->priority() <=> $b->priority());

        $running = $list;
        $trace = [];

        foreach ($rules as $rule) {
            if (! $rule->matches($ctx)) {
                continue;
            }

            $before = $running;
            $running = $rule->apply($running, $ctx);
            $trace[] = new AppliedRule($rule->code(), $rule->label(), $before, $running);

            if ($rule->isExclusive()) {
                break;
            }
        }

        return new PriceQuote(list: $list, final: $running, trace: $trace);
    }
}
