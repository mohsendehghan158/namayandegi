<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain\Rules;

use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\PaymentTerm;

/**
 * تخفیف نقدی یا جریمهٔ مهلت اعتباری. درصد منفی معنا ندارد، پس افزایش قیمت
 * با surcharge() ساخته می‌شود تا در ردِ محاسبه هم صریح دیده شود.
 */
final readonly class PaymentTermDiscount implements PricingRule
{
    private function __construct(
        private string $code,
        private string $label,
        private int $priority,
        private PaymentTerm $term,
        private float $percent,
        private bool $isSurcharge,
        private bool $exclusive = false,
    ) {}

    public static function discount(
        string $code,
        string $label,
        int $priority,
        PaymentTerm $term,
        float $percent,
        bool $exclusive = false,
    ): self {
        return new self($code, $label, $priority, $term, $percent, false, $exclusive);
    }

    public static function surcharge(
        string $code,
        string $label,
        int $priority,
        PaymentTerm $term,
        float $percent,
        bool $exclusive = false,
    ): self {
        return new self($code, $label, $priority, $term, $percent, true, $exclusive);
    }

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
        return $ctx->paymentTerm === $this->term;
    }

    public function apply(Money $running, PricingContext $ctx): Money
    {
        return $this->isSurcharge
            ? $running->plus($running->percentOf($this->percent))
            : $running->lessPercent($this->percent);
    }

    public function isExclusive(): bool
    {
        return $this->exclusive;
    }
}
