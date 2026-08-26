<?php

declare(strict_types=1);

namespace Modules\Sync\Infrastructure;

use Illuminate\Support\Facades\DB;
use Modules\Sync\Application\Ports\CatalogWriter;
use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Contracts\ErpStockLevel;

/**
 * نوشتن در جدول کاتالوگ و موجودی از راه Query Builder، نه مدل ماژول دیگر:
 * Sync مالک نگاشت است، نه مالک مدل.
 */
final class EloquentCatalogWriter implements CatalogWriter
{
    public function upsert(ErpProduct $product): void
    {
        DB::table('products')->updateOrInsert(
            ['sku' => $product->sku],
            [
                'name' => $product->name,
                'group_code' => $product->groupCode,
                'unit' => $product->unit,
                'tax_code' => $product->taxCode,
                'active' => $product->active,
                'erp_ref' => $product->erpRef,
                'synced_at' => now(),
                'updated_at' => now(),
                'created_at' => now(),
            ],
        );
    }

    public function setStock(ErpStockLevel $level): void
    {
        $productId = DB::table('products')->where('sku', $level->sku)->value('id');

        if ($productId === null) {
            return;
        }

        DB::table('stock_items')->updateOrInsert(
            ['product_id' => $productId, 'warehouse' => $level->warehouse],
            ['on_hand_qty' => $level->onHand, 'synced_at' => now(), 'updated_at' => now(), 'created_at' => now()],
        );
    }
}
