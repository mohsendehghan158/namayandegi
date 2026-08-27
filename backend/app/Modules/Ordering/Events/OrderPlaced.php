<?php

declare(strict_types=1);

namespace Modules\Ordering\Events;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

final readonly class OrderPlaced
{
    public function __construct(
        public OrderId $order,
        public DealerId $dealer,
        public Money $total,
        public bool $creditBlocked,
    ) {}
}
