<?php

declare(strict_types=1);

namespace Modules\Catalog\Infrastructure;

use Modules\Catalog\Contracts\ProductDirectory;
use Modules\Catalog\Contracts\ProductSummary;
use Modules\Catalog\Contracts\UnknownProduct;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\Shared\Domain\ProductId;

final class EloquentProductDirectory implements ProductDirectory
{
    public function byId(ProductId $product): ProductSummary
    {
        $row = Product::query()->find($product->value) ?? throw new UnknownProduct((string) $product->value);

        return $this->toSummary($row);
    }

    public function bySku(string $sku): ProductSummary
    {
        $row = Product::query()->where('sku', $sku)->first() ?? throw new UnknownProduct($sku);

        return $this->toSummary($row);
    }

    public function many(array $products): array
    {
        $ids = array_map(fn (ProductId $p) => $p->value, $products);

        $summaries = [];

        foreach (Product::query()->whereIn('id', $ids)->get() as $row) {
            $summaries[(int) $row->id] = $this->toSummary($row);
        }

        return $summaries;
    }

    private function toSummary(Product $row): ProductSummary
    {
        return new ProductSummary(
            id: $row->productId(),
            sku: $row->sku,
            name: $row->name,
            group: (string) $row->group_code,
            unit: (string) $row->unit,
            taxCode: (string) $row->tax_code,
            active: (bool) $row->active,
        );
    }
}
