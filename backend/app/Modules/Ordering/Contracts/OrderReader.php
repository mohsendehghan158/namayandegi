<?php

declare(strict_types=1);

namespace Modules\Ordering\Contracts;

use Modules\Shared\Domain\OrderId;

/** خواندنی‌های منتشرشدهٔ سفارش. نوشتن از این مسیر ممکن نیست. */
interface OrderReader
{
    public function summary(OrderId $order): OrderSummary;
}
