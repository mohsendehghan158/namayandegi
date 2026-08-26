<?php

declare(strict_types=1);

namespace Modules\Ordering\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class OrderLineModel extends Model
{
    protected $table = 'order_lines';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'delivered_quantity' => 'integer',
            'list_unit_price_rials' => 'integer',
            'unit_price_rials' => 'integer',
            'line_total_rials' => 'integer',
            'price_trace' => 'array',
        ];
    }

    /** تحویل جزئی: ردیف تا وقتی همهٔ تعدادش نرسیده، باز است. */
    public function isFullyDelivered(): bool
    {
        return $this->delivered_quantity >= $this->quantity;
    }
}
