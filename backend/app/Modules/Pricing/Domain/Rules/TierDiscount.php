<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain\Rules;

use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;
use Modules\Shared\Domain\Money;

/** تخفیف سطح نمایندگی (برنزی/نقره‌ای/طلایی). */
final readonly class TierDiscount implements PricingRule
{
    public function __construct(
        private string $code,
        private string $label,
        private int $priority,
        private string $tier,
        private float $percent,
        private bool $exclusive = false,
    ) {}

    public function code(): string
    {
        return $this->code;
    }

    public function label(): string
    {
        return $this->label;
    }

    public function priority(): int
    {
        return $this->priority;
    }

    public function matches(PricingContext $ctx): bool
    {
        return $ctx->dealerTier === $this->tier;
    }

    public function apply(Money $running, PricingContext $ctx): Money
    {
        return $running->lessPercent($this->percent);
    }

    public function isExclusive(): bool
    {
        return $this->exclusive;
    }
}
