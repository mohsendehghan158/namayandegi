<?php

declare(strict_types=1);

namespace Modules\Invoicing\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceModel;

/** @mixin InvoiceModel */
final class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'number' => $this->number,
            'order_id' => $this->order_id,
            'net' => $this->net_rials,
            'vat' => $this->vat_rials,
            'gross' => $this->gross_rials,
            'settled' => $this->settled_rials,
            'outstanding' => $this->gross_rials - $this->settled_rials,
            'issued_at' => $this->issued_at?->toIso8601String(),
            'due_at' => $this->due_at?->toIso8601String(),
        ];
    }
}
