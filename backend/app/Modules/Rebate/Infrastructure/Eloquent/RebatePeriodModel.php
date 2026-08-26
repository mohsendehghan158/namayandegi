<?php

declare(strict_types=1);

namespace Modules\Rebate\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class RebatePeriodModel extends Model
{
    use BelongsToDealer;

    protected $table = 'rebate_periods';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'volume_rials' => 'integer',
            'accrued_rials' => 'integer',
            'settled_at' => 'immutable_datetime',
        ];
    }
}
