<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class StockReservationModel extends Model
{
    protected $table = 'stock_reservations';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['quantity' => 'integer', 'expires_at' => 'immutable_datetime'];
    }
}
