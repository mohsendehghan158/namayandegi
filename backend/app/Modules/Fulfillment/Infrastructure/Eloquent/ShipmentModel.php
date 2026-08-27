<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class ShipmentModel extends Model
{
    use BelongsToDealer;

    protected $table = 'shipments';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'waybill_number';
    }

    protected function casts(): array
    {
        return ['shipped_at' => 'immutable_datetime', 'delivered_at' => 'immutable_datetime'];
    }
}
