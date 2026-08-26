<?php

declare(strict_types=1);

namespace Modules\Sync\Contracts;

final readonly class ErpProduct
{
    public function __construct(
        public string $erpRef,
        public string $sku,
        public string $name,
        public string $groupCode,
        public string $unit,
        public string $taxCode,
        public bool $active,
    ) {}
}
