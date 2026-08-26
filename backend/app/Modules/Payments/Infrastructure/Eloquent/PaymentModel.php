<?php

declare(strict_types=1);

namespace Modules\Payments\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class PaymentModel extends Model
{
    use BelongsToDealer;

    protected $table = 'payments';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['amount_rials' => 'integer', 'allocated_rials' => 'integer'];
    }
}
