<?php

declare(strict_types=1);

namespace Modules\Quoting\Domain;

use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;

final readonly class QuoteLineOffer
{
    public function __construct(
        public ProductId $product,
        public int $quantity,
        public Money $listPrice,
        public Money $offeredPrice,
        public Money $cost,
    ) {}

    public function lineTotal(): Money
    {
        return $this->offeredPrice->times($this->quantity);
    }

    public function marginPercent(PriceFloor $floor): float
    {
        return $floor->marginPercent($this->cost, $this->offeredPrice);
    }

    public function isBelowFloor(PriceFloor $floor): bool
    {
        return ! $floor->allows($this->cost, $this->offeredPrice);
    }

    public function discountFromList(): float
    {
        if ($this->listPrice->isZero()) {
            return 0.0;
        }

        return round($this->listPrice->minus($this->offeredPrice)->rials / $this->listPrice->rials * 100, 2);
    }
}
