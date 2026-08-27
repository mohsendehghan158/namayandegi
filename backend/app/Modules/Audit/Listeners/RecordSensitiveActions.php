<?php

declare(strict_types=1);

namespace Modules\Audit\Listeners;

use Modules\Audit\Contracts\AuditTrail;
use Modules\Credit\Events\CreditBlocked;
use Modules\Credit\Events\CreditBlockReleased;
use Modules\Ordering\Events\OrderCancelled;
use Modules\Ordering\Events\OrderStatusChanged;

/**
 * ممیزی از رویدادها تغذیه می‌شود، ولی این تنها ضمانت نیست: دلیل اجباری
 * در امضای خودِ اکشن نشسته است. اگر روزی مسیری اضافه شود که رویداد منتشر
 * نکند، دست‌کم دلیلش را نمی‌تواند جا بیندازد.
 */
final class RecordSensitiveActions
{
    public function __construct(private readonly AuditTrail $trail) {}

    public function handleCreditBlockReleased(CreditBlockReleased $event): void
    {
        $this->trail->record(
            action: 'credit.block_released',
            subjectType: 'dealer',
            subjectId: (string) $event->dealer->value,
            actor: $event->actor,
            reason: $event->reason,
        );
    }

    public function handleCreditBlocked(CreditBlocked $event): void
    {
        $this->trail->record(
            action: 'credit.blocked',
            subjectType: 'order',
            subjectId: (string) $event->order->value,
            meta: [
                'dealer_id' => $event->dealer->value,
                'reason' => $event->reason->value,
                'amount' => $event->amount->rials,
                'shortfall' => $event->shortfall?->rials,
            ],
        );
    }

    public function handleOrderCancelled(OrderCancelled $event): void
    {
        $this->trail->record(
            action: 'order.cancelled',
            subjectType: 'order',
            subjectId: (string) $event->order->value,
            reason: $event->reason,
            meta: ['dealer_id' => $event->dealer->value, 'total' => $event->total->rials],
        );
    }

    public function handleOrderStatusChanged(OrderStatusChanged $event): void
    {
        $this->trail->record(
            action: 'order.status_changed',
            subjectType: 'order',
            subjectId: (string) $event->order->value,
            actor: $event->actor,
            meta: ['from' => $event->from->value, 'to' => $event->to->value],
        );
    }
}
