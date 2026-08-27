<?php

declare(strict_types=1);

namespace Modules\Ordering\Events;

use Modules\Ordering\Domain\OrderStatus;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\UserId;

final readonly class OrderStatusChanged
{
    public function __construct(
        public OrderId $order,
        public OrderStatus $from,
        public OrderStatus $to,
        public ?UserId $actor,
    ) {}
}
