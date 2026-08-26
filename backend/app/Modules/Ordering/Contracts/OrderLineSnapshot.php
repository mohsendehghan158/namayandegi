<?php

declare(strict_types=1);

namespace Modules\Ordering\Contracts;

use Modules\Shared\Domain\ProductId;

final readonly class OrderLineSnapshot
{
    public function __construct(
        public ProductId $product,
        public string $sku,
        public int $quantity,
    ) {}
}
