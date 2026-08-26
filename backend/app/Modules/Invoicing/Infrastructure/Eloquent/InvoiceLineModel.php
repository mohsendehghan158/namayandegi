<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class InvoiceLineModel extends Model
{
    protected $table = 'invoice_lines';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price_rials' => 'integer',
            'discount_rials' => 'integer',
            'vat_percent' => 'float',
        ];
    }
}
