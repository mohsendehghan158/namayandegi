<?php

declare(strict_types=1);

namespace Modules\Sync\Application\Ports;

use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Contracts\ErpStockLevel;

interface CatalogWriter
{
    public function upsert(ErpProduct $product): void;

    public function setStock(ErpStockLevel $level): void;
}
