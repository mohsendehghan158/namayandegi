<?php

declare(strict_types=1);

namespace Modules\Ordering\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\Ordering\Application\CancelOrder;
use Modules\Ordering\Application\PlaceOrder;
use Modules\Ordering\Http\Requests\PlaceOrderRequest;
use Modules\Ordering\Http\Resources\OrderResource;
use Modules\Ordering\Infrastructure\Eloquent\Order;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Support\DealerContext;

final class PortalOrderController
{
    public function __construct(private readonly DealerContext $context) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        // هیچ where روی dealer_id اینجا نیست: DealerScope کار خودش را می‌کند.
        $orders = Order::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->latest('placed_at')
            ->paginate(perPage: min($request->integer('per_page', 20), 100));

        return OrderResource::collection($orders);
    }

    public function show(Order $order): OrderResource
    {
        return new OrderResource($order->load(['lines', 'transitions']));
    }

    public function store(PlaceOrderRequest $request, PlaceOrder $place): JsonResponse
    {
        $placed = $place(
            dealer: $this->context->dealer(),
            requestedLines: $request->validated('lines'),
            paymentTerm: PaymentTerm::from($request->validated('payment_term')),
            placedBy: $request->user()->userId(),
            note: $request->validated('note'),
        );

        return new JsonResponse([
            'data' => [
                'order_id' => $placed->order->value,
                'status' => $placed->status->value,
                'status_label' => $placed->status->label(),
                'total' => $placed->total->rials,
                'credit_blocked' => $placed->creditBlocked,
                'credit_block_label' => $placed->creditBlockLabel,
                'shortfall' => $placed->shortfall?->rials,
                'quota_approval_needed' => $placed->quotaApprovalNeeded,
            ],
        ], 201);
    }

    public function cancel(Request $request, Order $order, CancelOrder $cancel): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:500'],
        ]);

        $cancel($order->orderId(), new Reason($validated['reason']), $request->user()->userId());

        return new JsonResponse(null, 204);
    }
}
