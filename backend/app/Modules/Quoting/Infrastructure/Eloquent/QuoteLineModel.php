<?php

declare(strict_types=1);

namespace Modules\Quoting\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class QuoteLineModel extends Model
{
    protected $table = 'quote_lines';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'list_unit_price_rials' => 'integer',
            'offered_unit_price_rials' => 'integer',
            'cost_unit_rials' => 'integer',
        ];
    }
}
