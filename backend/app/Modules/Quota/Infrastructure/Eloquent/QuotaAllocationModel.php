<?php

declare(strict_types=1);

namespace Modules\Quota\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class QuotaAllocationModel extends Model
{
    protected $table = 'quota_allocations';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'allocated_qty' => 'integer',
            'consumed_qty' => 'integer',
        ];
    }
}
