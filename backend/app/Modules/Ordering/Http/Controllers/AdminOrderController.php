<?php

declare(strict_types=1);

namespace Modules\Ordering\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\Ordering\Application\MarkOrderDelivered;
use Modules\Ordering\Application\TransitionOrder;
use Modules\Ordering\Domain\OrderStateMachine;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Http\Resources\OrderResource;
use Modules\Ordering\Infrastructure\Eloquent\Order;

final class AdminOrderController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = Order::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->when($request->integer('dealer_id'), fn ($q, $id) => $q->where('dealer_id', $id))
            ->latest('placed_at')
            ->paginate(perPage: min($request->integer('per_page', 25), 100));

        return OrderResource::collection($orders);
    }

    public function show(Order $order, OrderStateMachine $machine): OrderResource
    {
        return (new OrderResource($order->load(['lines', 'transitions'])))->additional([
            'meta' => [
                'allowed_transitions' => array_map(
                    fn (OrderStatus $s) => ['value' => $s->value, 'label' => $s->label()],
                    $machine->allowedFrom($order->status()),
                ),
            ],
        ]);
    }

    public function transition(Request $request, Order $order, TransitionOrder $transition): JsonResponse
    {
        $validated = $request->validate([
            'to' => ['required', 'string', 'in:'.implode(',', array_column(OrderStatus::cases(), 'value'))],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $transition(
            $order->orderId(),
            OrderStatus::from($validated['to']),
            $request->user()->userId(),
            $validated['reason'] ?? null,
        );

        return new JsonResponse(null, 204);
    }

    public function deliver(Request $request, Order $order, MarkOrderDelivered $deliver): JsonResponse
    {
        $deliver($order->orderId(), $request->user()->userId());

        return new JsonResponse(null, 204);
    }
}
