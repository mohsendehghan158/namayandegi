<?php

declare(strict_types=1);

namespace Modules\Ordering\Events;

use Modules\Ordering\Contracts\OrderLineSnapshot;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\Reason;

final readonly class OrderCancelled
{
    /** @param list<OrderLineSnapshot> $lines سهمیهٔ مصرف‌شده از روی همین برمی‌گردد */
    public function __construct(
        public OrderId $order,
        public DealerId $dealer,
        public Money $total,
        public Reason $reason,
        public array $lines = [],
    ) {}
}
