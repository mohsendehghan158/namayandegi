<?php

declare(strict_types=1);

namespace Modules\Ordering\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

/** تاریخچهٔ وضعیت — همان تایم‌لاینی که در صفحهٔ سفارش دیده می‌شود. */
final class OrderTransitionModel extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'order_transitions';

    protected $guarded = [];
}
