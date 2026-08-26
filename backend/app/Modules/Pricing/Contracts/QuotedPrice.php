<?php

declare(strict_types=1);

namespace Modules\Pricing\Contracts;

use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;

final readonly class QuotedPrice
{
    /** @param list<array{code:string,label:string,before:int,after:int,delta:int}> $trace */
    public function __construct(
        public ProductId $product,
        public int $quantity,
        public Money $listUnitPrice,
        public Money $finalUnitPrice,
        public Money $lineTotal,
        public array $trace,
    ) {}

    public function unitDiscount(): Money
    {
        return $this->listUnitPrice->minus($this->finalUnitPrice);
    }
}
