<?php

declare(strict_types=1);

namespace Modules\Pricing\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Pricing\Contracts\QuotedPrice;

/** @mixin QuotedPrice */
final class QuotedPriceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'product_id' => $this->product->value,
            'quantity' => $this->quantity,
            'list_unit_price' => $this->listUnitPrice->rials,
            'final_unit_price' => $this->finalUnitPrice->rials,
            'unit_discount' => $this->unitDiscount()->rials,
            'line_total' => $this->lineTotal->rials,

            // «چرا این قیمت؟» — همان ردی که موتور تولید کرده، بدون بازمحاسبه.
            'trace' => $this->trace,
        ];
    }
}
