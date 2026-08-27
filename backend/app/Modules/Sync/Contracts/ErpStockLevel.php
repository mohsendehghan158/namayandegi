<?php

declare(strict_types=1);

namespace Modules\Sync\Contracts;

final readonly class ErpStockLevel
{
    public function __construct(
        public string $sku,
        public string $warehouse,
        public int $onHand,
    ) {}
}
