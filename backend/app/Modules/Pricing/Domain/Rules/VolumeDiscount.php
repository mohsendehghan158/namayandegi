<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain\Rules;

use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;
use Modules\Shared\Domain\Money;

/** پلکان تعداد: از این مقدار به بالا، این درصد. */
final readonly class VolumeDiscount implements PricingRule
{
    public function __construct(
        private string $code,
        private string $label,
        private int $priority,
        private int $minQuantity,
        private float $percent,
        private bool $exclusive = false,
        private ?string $productGroup = null,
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
        if ($this->productGroup !== null && $this->productGroup !== $ctx->productGroup) {
            return false;
        }

        return $ctx->quantity >= $this->minQuantity;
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
