<?php

declare(strict_types=1);

namespace Modules\Catalog\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Catalog\Infrastructure\Eloquent\Product;

/** @mixin Product */
final class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'group' => $this->group_code,
            'unit' => $this->unit,
            'tax_code' => $this->tax_code,
            'active' => $this->active,

            // قیمت و سهمیه از ماژول‌های خودشان می‌آیند و فقط وقتی که
            // کنترلر پرتال آن‌ها را ضمیمه کرده باشد.
            'price' => $this->additional['price'][$this->id] ?? null,
            'quota_remaining' => $this->additional['quota'][$this->id] ?? null,
        ];
    }
}
