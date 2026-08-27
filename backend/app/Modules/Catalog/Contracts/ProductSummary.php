<?php

declare(strict_types=1);

namespace Modules\Catalog\Contracts;

use Modules\Shared\Domain\ProductId;

final readonly class ProductSummary
{
    public function __construct(
        public ProductId $id,
        public string $sku,
        public string $name,
        public string $group,
        public string $unit,
        public string $taxCode,
        public bool $active,
    ) {}
}
