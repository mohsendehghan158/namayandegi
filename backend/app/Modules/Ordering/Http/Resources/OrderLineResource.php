<?php

declare(strict_types=1);

namespace Modules\Ordering\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Ordering\Infrastructure\Eloquent\OrderLineModel;

/** @mixin OrderLineModel */
final class OrderLineResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'product_id' => $this->product_id,
            'sku' => $this->sku,
            'name' => $this->name,
            'quantity' => $this->quantity,
            'delivered_quantity' => $this->delivered_quantity,
            'list_unit_price' => $this->list_unit_price_rials,
            'unit_price' => $this->unit_price_rials,
            'line_total' => $this->line_total_rials,
            'price_trace' => $this->price_trace,
        ];
    }
}
