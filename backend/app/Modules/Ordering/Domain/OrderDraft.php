<?php

declare(strict_types=1);

namespace Modules\Ordering\Domain;

use DomainException;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;

/**
 * سبد قیمت‌گذاری‌شده، پیش از آنکه سفارش شود.
 *
 * جمع کل از جمع ردیف‌ها می‌آید و هیچ درصدی روی جمع کل اعمال نمی‌شود؛
 * همین است که جلوی اختلاف یک‌ریالی بین جمع سبد و جمع ردیف‌ها را می‌گیرد.
 */
final readonly class OrderDraft
{
    /** @param list<OrderLine> $lines */
    public function __construct(
        public DealerId $dealer,
        public array $lines,
    ) {
        if ($lines === []) {
            throw new DomainException('سفارش بدون ردیف قابل ثبت نیست.');
        }
    }

    public function subtotal(): Money
    {
        return Money::sum(...array_map(fn (OrderLine $l) => $l->listTotal(), $this->lines));
    }

    public function discount(): Money
    {
        return Money::sum(...array_map(fn (OrderLine $l) => $l->discount(), $this->lines));
    }

    public function total(): Money
    {
        return Money::sum(...array_map(fn (OrderLine $l) => $l->lineTotal(), $this->lines));
    }

    public function discountPercent(): float
    {
        if ($this->subtotal()->isZero()) {
            return 0.0;
        }

        return round($this->discount()->rials / $this->subtotal()->rials * 100, 4);
    }

    public function lineCount(): int
    {
        return count($this->lines);
    }
}
