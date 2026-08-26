<?php

declare(strict_types=1);

namespace Modules\Ordering\Domain;

use InvalidArgumentException;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;

final readonly class OrderLine
{
    /** @param list<array{code:string,label:string,before:int,after:int,delta:int}> $priceTrace */
    public function __construct(
        public ProductId $product,
        public string $sku,
        public string $name,
        public int $quantity,
        public Money $listUnitPrice,
        public Money $unitPrice,
        public array $priceTrace = [],
    ) {
        if ($quantity < 1) {
            throw new InvalidArgumentException('تعداد هر ردیف باید دست‌کم ۱ باشد.');
        }
    }

    public function lineTotal(): Money
    {
        return $this->unitPrice->times($this->quantity);
    }

    public function listTotal(): Money
    {
        return $this->listUnitPrice->times($this->quantity);
    }

    public function discount(): Money
    {
        return $this->listTotal()->minus($this->lineTotal());
    }
}
