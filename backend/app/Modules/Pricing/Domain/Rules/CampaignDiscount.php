<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain\Rules;

use DateTimeImmutable;
use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;
use Modules\Shared\Domain\Money;

/** کمپین زمان‌دار روی یک گروه کالا یا یک کد کمپین. */
final readonly class CampaignDiscount implements PricingRule
{
    public function __construct(
        private string $code,
        private string $label,
        private int $priority,
        private float $percent,
        private ?DateTimeImmutable $startsAt = null,
        private ?DateTimeImmutable $endsAt = null,
        private ?string $productGroup = null,
        private bool $requiresCode = false,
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
        if ($this->startsAt !== null && $ctx->at < $this->startsAt) {
            return false;
        }

        if ($this->endsAt !== null && $ctx->at > $this->endsAt) {
            return false;
        }

        if ($this->productGroup !== null && $this->productGroup !== $ctx->productGroup) {
            return false;
        }

        return ! $this->requiresCode || $ctx->hasCampaign($this->code);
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
