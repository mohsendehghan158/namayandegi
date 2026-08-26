<?php

declare(strict_types=1);

namespace Modules\Ordering\Infrastructure;

use Modules\Ordering\Contracts\OrderReader;
use Modules\Ordering\Contracts\OrderSummary;
use Modules\Ordering\Infrastructure\Eloquent\Order;
use Modules\Ordering\Infrastructure\Eloquent\OrderLineModel;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\PaymentTerm;
use RuntimeException;

final class EloquentOrderReader implements OrderReader
{
    public function summary(OrderId $order): OrderSummary
    {
        $row = Order::query()->withoutDealerScope()->find($order->value)
            ?? throw new RuntimeException("سفارش {$order->value} یافت نشد.");

        $lines = OrderLineModel::query()
            ->where('order_id', $order->value)
            ->get()
            ->map(fn (OrderLineModel $line) => [
                'product_id' => (int) $line->product_id,
                'sku' => (string) $line->sku,
                'name' => (string) $line->name,
                'quantity' => (int) $line->quantity,
                'unit_price_rials' => (int) $line->unit_price_rials,
                'discount_rials' => 0,
            ])
            ->values()
            ->all();

        return new OrderSummary(
            id: $order,
            dealer: $row->dealerId(),
            number: (string) $row->number,
            status: (string) $row->status,
            total: Money::rials((int) $row->total_rials),
            paymentTermDays: PaymentTerm::from((string) $row->payment_term)->days(),
            invoiceLines: $lines,
        );
    }
}
