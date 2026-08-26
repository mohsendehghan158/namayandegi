<?php

declare(strict_types=1);

namespace Modules\Ordering\Infrastructure;

use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Contracts\OrderLineSnapshot;
use Modules\Ordering\Domain\OrderDraft;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Infrastructure\Eloquent\Order;
use Modules\Ordering\Infrastructure\Eloquent\OrderLineModel;
use Modules\Ordering\Infrastructure\Eloquent\OrderTransitionModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\ProductId;
use Modules\Shared\Domain\UserId;
use RuntimeException;

final class EloquentOrders implements Orders
{
    public function persist(
        OrderDraft $draft,
        OrderStatus $status,
        PaymentTerm $paymentTerm,
        UserId $placedBy,
        ?string $blockReason,
        ?string $note,
    ): OrderId {
        $order = Order::query()->create([
            'dealer_id' => $draft->dealer->value,
            'number' => $this->nextNumber(),
            'status' => $status->value,
            'payment_term' => $paymentTerm->value,
            'subtotal_rials' => $draft->subtotal()->rials,
            'discount_rials' => $draft->discount()->rials,
            'total_rials' => $draft->total()->rials,
            'placed_by_user_id' => $placedBy->value,
            'placed_at' => now(),
            'credit_block_reason' => $blockReason,
            'note' => $note,
        ]);

        foreach ($draft->lines as $line) {
            OrderLineModel::query()->create([
                'order_id' => $order->id,
                'product_id' => $line->product->value,
                'sku' => $line->sku,
                'name' => $line->name,
                'quantity' => $line->quantity,
                'delivered_quantity' => 0,
                'list_unit_price_rials' => $line->listUnitPrice->rials,
                'unit_price_rials' => $line->unitPrice->rials,
                'line_total_rials' => $line->lineTotal()->rials,
                'price_trace' => $line->priceTrace,
            ]);
        }

        return $order->orderId();
    }

    public function statusOf(OrderId $order): OrderStatus
    {
        return $this->find($order)->status();
    }

    public function changeStatus(OrderId $order, OrderStatus $to, ?UserId $actor, ?string $reason): void
    {
        $row = $this->find($order);
        $from = $row->status();

        $row->forceFill(['status' => $to->value])->save();

        OrderTransitionModel::query()->create([
            'order_id' => $order->value,
            'from_status' => $from->value,
            'to_status' => $to->value,
            'actor_user_id' => $actor?->value,
            'reason' => $reason,
        ]);
    }

    public function recordCreditBlock(OrderId $order, string $reasonCode): void
    {
        $this->find($order)->forceFill(['credit_block_reason' => $reasonCode])->save();
    }

    public function totalOf(OrderId $order): Money
    {
        return Money::rials((int) $this->find($order)->total_rials);
    }

    public function dealerOf(OrderId $order): DealerId
    {
        return $this->find($order)->dealerId();
    }

    public function linesOf(OrderId $order): array
    {
        return OrderLineModel::query()
            ->where('order_id', $order->value)
            ->get()
            ->map(fn (OrderLineModel $line) => new OrderLineSnapshot(
                product: ProductId::from((int) $line->product_id),
                sku: (string) $line->sku,
                quantity: (int) $line->quantity,
            ))
            ->values()
            ->all();
    }

    private function nextNumber(): string
    {
        return 'SO-'.now()->format('Ym').'-'.str_pad((string) (Order::query()->withoutDealerScope()->count() + 1), 5, '0', STR_PAD_LEFT);
    }

    private function find(OrderId $order): Order
    {
        return Order::query()->withoutDealerScope()->find($order->value)
            ?? throw new RuntimeException("سفارش {$order->value} یافت نشد.");
    }
}
