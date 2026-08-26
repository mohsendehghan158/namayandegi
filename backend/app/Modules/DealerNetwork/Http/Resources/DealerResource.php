<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;

/** @mixin Dealer */
final class DealerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'tier' => $this->tier,
            'status' => $this->status,
            'province' => $this->province,
            'sales_rep' => $this->sales_rep,
            'joined_at' => $this->joined_at?->toDateString(),
        ];
    }
}
