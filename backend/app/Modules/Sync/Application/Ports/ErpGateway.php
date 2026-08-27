<?php

declare(strict_types=1);

namespace Modules\Sync\Application\Ports;

use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Contracts\ErpStockLevel;

/**
 * پورت سامانهٔ حسابداری.
 *
 * روزی که از سپیدار به راهکاران مهاجرت کنید، فقط یک آداپتور عوض می‌شود
 * و تست قرارداد بلافاصله می‌گوید آداپتور جدید کجا با قدیمی فرق دارد.
 */
interface ErpGateway
{
    /** @return iterable<ErpProduct> */
    public function products(?string $changedSince = null): iterable;

    /** @return iterable<ErpStockLevel> */
    public function stockLevels(): iterable;

    public function name(): string;
}
