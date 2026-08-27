<?php

declare(strict_types=1);

namespace Modules\Sync\Infrastructure;

use Modules\Sync\Application\Ports\ErpGateway;
use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Contracts\ErpStockLevel;

/**
 * بدل حسابداری.
 *
 * وجودش یعنی ساخت کاتالوگ و همگام‌سازی به دسترسی واقعی به سرور حسابداری
 * گره نمی‌خورد — همان قدم سومِ ترتیب ساخت.
 */
final class FakeErpGateway implements ErpGateway
{
    /** @param list<ErpProduct> $products */
    public function __construct(
        private array $products = [],
        /** @var list<ErpStockLevel> */
        private array $stock = [],
    ) {
        if ($this->products === []) {
            $this->products = [
                new ErpProduct('ERP-1001', 'SKU-1001', 'فیلتر روغن', 'filters', 'عدد', '2710123456781', true),
                new ErpProduct('ERP-1002', 'SKU-1002', 'فیلتر هوا', 'filters', 'عدد', '2710123456782', true),
                new ErpProduct('ERP-2001', 'SKU-2001', 'لنت ترمز جلو', 'brakes', 'ست', '2710123456783', true),
            ];
        }

        if ($this->stock === []) {
            $this->stock = [
                new ErpStockLevel('SKU-1001', 'main', 240),
                new ErpStockLevel('SKU-1002', 'main', 180),
                new ErpStockLevel('SKU-2001', 'main', 60),
            ];
        }
    }

    public function products(?string $changedSince = null): iterable
    {
        return $this->products;
    }

    public function stockLevels(): iterable
    {
        return $this->stock;
    }

    public function name(): string
    {
        return 'fake';
    }
}
