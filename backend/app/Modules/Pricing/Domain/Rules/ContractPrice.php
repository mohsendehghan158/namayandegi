<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain\Rules;

use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\PricingRule;
use Modules\Shared\Domain\Money;

/**
 * قیمت قراردادی یک نماینده روی یک کالا.
 *
 * ذاتاً انحصاری است: وقتی قیمتی در قرارداد نوشته شده، هیچ تخفیف دیگری
 * نباید رویش سوار شود. زنجیره اینجا قطع می‌شود و ردِ محاسبه همین را
 * نشان می‌دهد.
 */
final readonly class ContractPrice implements PricingRule
{
    public function __construct(
        private string $code,
        private string $label,
        private int $priority,
        private Money $price,
        private int $dealerId,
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
        return $ctx->dealer->value === $this->dealerId;
    }

    public function apply(Money $running, PricingContext $ctx): Money
    {
        return $this->price;
    }

    public function isExclusive(): bool
    {
        return true;
    }
}
