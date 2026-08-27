<?php

declare(strict_types=1);

namespace Modules\Quoting\Application;

use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;

final readonly class QuoteLineCost
{
    public function __construct(
        public ProductId $product,
        public int $quantity,
        public Money $listPrice,
        public Money $cost,
    ) {}
}
