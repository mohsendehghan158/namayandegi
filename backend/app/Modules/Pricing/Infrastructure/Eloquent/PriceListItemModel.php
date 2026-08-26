<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class PriceListItemModel extends Model
{
    protected $table = 'price_list_items';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['unit_price_rials' => 'integer'];
    }
}
