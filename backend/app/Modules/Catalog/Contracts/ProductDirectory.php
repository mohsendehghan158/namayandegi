<?php

declare(strict_types=1);

namespace Modules\Catalog\Contracts;

use Modules\Shared\Domain\ProductId;

interface ProductDirectory
{
    /** @throws UnknownProduct */
    public function byId(ProductId $product): ProductSummary;

    /** @throws UnknownProduct */
    public function bySku(string $sku): ProductSummary;

    /**
     * @param  list<ProductId>  $products
     * @return array<int, ProductSummary> کلید: شناسهٔ عددی کالا
     */
    public function many(array $products): array;
}
