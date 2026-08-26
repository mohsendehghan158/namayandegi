<?php

declare(strict_types=1);

namespace Modules\Ordering\Application\Ports;

use Modules\Ordering\Domain\OrderDraft;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\UserId;

interface Orders
{
    public function persist(
        OrderDraft $draft,
        OrderStatus $status,
        PaymentTerm $paymentTerm,
        UserId $placedBy,
        ?string $blockReason,
        ?string $note,
    ): OrderId;

    public function statusOf(OrderId $order): OrderStatus;

    public function changeStatus(OrderId $order, OrderStatus $to, ?UserId $actor, ?string $reason): void;

    public function recordCreditBlock(OrderId $order, string $reasonCode): void;

    public function totalOf(OrderId $order): \Modules\Shared\Domain\Money;

    public function dealerOf(OrderId $order): \Modules\Shared\Domain\DealerId;

    /** @return list<\Modules\Ordering\Contracts\OrderLineSnapshot> */
    public function linesOf(OrderId $order): array;
}
