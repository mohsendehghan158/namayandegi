<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Modules\Ordering\Domain\OrderStatus;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

final readonly class PlacedOrder
{
    /** @param list<string> $quotaApprovalNeeded */
    public function __construct(
        public OrderId $order,
        public OrderStatus $status,
        public Money $total,
        public bool $creditBlocked,
        public ?string $creditBlockLabel,
        public ?Money $shortfall,
        public array $quotaApprovalNeeded,
    ) {}
}
