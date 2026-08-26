<?php

declare(strict_types=1);

namespace Modules\Invoicing\Listeners;

use Modules\Invoicing\Application\IssueInvoice;
use Modules\Ordering\Contracts\OrderReader;
use Modules\Ordering\Events\OrderDelivered;

/**
 * Ordering از وجود این کلاس بی‌خبر است.
 *
 * افزودن «فاکتور خودکار پس از تحویل» هیچ تغییری در ماژول سفارش نخواست —
 * همان چیزی که مرزِ رویدادی قرار بود بدهد.
 */
final class IssueInvoiceOnDelivery
{
    public function __construct(
        private readonly IssueInvoice $issue,
        private readonly OrderReader $orders,
    ) {}

    public function handle(OrderDelivered $event): void
    {
        $order = $this->orders->summary($event->order);

        ($this->issue)(
            dealer: $event->dealer,
            order: $event->order,
            lines: $order->invoiceLines,
            paymentTermDays: $order->paymentTermDays,
            reservedAmount: $order->total,
        );
    }
}
