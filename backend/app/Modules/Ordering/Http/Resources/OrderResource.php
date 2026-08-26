<?php

declare(strict_types=1);

namespace Modules\Ordering\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Ordering\Infrastructure\Eloquent\Order;

/** @mixin Order */
final class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'number' => $this->number,
            'status' => $this->status,
            'status_label' => $this->status()->label(),
            'payment_term' => $this->payment_term,
            'subtotal' => $this->subtotal_rials,
            'discount' => $this->discount_rials,
            'total' => $this->total_rials,
            'credit_block_reason' => $this->credit_block_reason,
            'note' => $this->note,
            'placed_at' => $this->placed_at?->toIso8601String(),
            'lines' => OrderLineResource::collection($this->whenLoaded('lines')),
            'timeline' => $this->whenLoaded('transitions', fn () => $this->transitions->map(fn ($t) => [
                'from' => $t->from_status,
                'to' => $t->to_status,
                'reason' => $t->reason,
                'at' => $t->created_at?->toIso8601String(),
            ])),
        ];
    }
}
