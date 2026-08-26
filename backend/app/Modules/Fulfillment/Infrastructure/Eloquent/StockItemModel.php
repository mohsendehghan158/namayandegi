<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class StockItemModel extends Model
{
    protected $table = 'stock_items';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['on_hand_qty' => 'integer'];
    }
}
