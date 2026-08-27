<?php

declare(strict_types=1);

namespace Modules\Ordering\Contracts;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\UserId;

/**
 * تنها راه ثبت سفارش از بیرون ماژول.
 *
 * وجودش برای این است که استعلام و هر مسیر آیندهٔ دیگری نتوانند یک
 * «ثبت سفارش» دوم بسازند که از کنترل اعتبار و سهمیه رد نشود.
 */
interface OrderPlacement
{
    /** @param list<array{product_id:int,quantity:int}> $lines */
    public function place(
        DealerId $dealer,
        array $lines,
        string $paymentTerm,
        UserId $placedBy,
        ?string $note = null,
    ): int;
}
