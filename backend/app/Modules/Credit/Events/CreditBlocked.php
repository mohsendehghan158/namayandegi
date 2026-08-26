<?php

declare(strict_types=1);

namespace Modules\Credit\Events;

use Modules\Credit\Domain\BlockReason;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

final readonly class CreditBlocked
{
    public function __construct(
        public DealerId $dealer,
        public OrderId $order,
        public Money $amount,
        public BlockReason $reason,
        public ?Money $shortfall,
    ) {}
}
