<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain;

use JsonSerializable;
use Modules\Shared\Domain\Money;

/**
 * نتیجه فقط یک عدد نیست؛ ردِ محاسبه را هم با خودش حمل می‌کند.
 * همین رد است که «چرا این قیمت؟» را جواب می‌دهد و شبیه‌ساز کارشناس را می‌سازد.
 */
final readonly class PriceQuote implements JsonSerializable
{
    /** @param list<AppliedRule> $trace */
    public function __construct(
        public Money $list,
        public Money $final,
        public array $trace,
    ) {}

    public function totalDiscount(): Money
    {
        return $this->list->minus($this->final);
    }

    public function discountPercent(): float
    {
        if ($this->list->isZero()) {
            return 0.0;
        }

        return round($this->totalDiscount()->rials / $this->list->rials * 100, 4);
    }

    public function forQuantity(int $quantity): Money
    {
        return $this->final->times($quantity);
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return [
            'list' => $this->list->rials,
            'final' => $this->final->rials,
            'total_discount' => $this->totalDiscount()->rials,
            'discount_percent' => $this->discountPercent(),
            'trace' => $this->trace,
        ];
    }
}
