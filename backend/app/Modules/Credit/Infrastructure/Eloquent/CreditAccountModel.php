<?php

declare(strict_types=1);

namespace Modules\Credit\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class CreditAccountModel extends Model
{
    protected $table = 'credit_accounts';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'limit_rials' => 'integer',
            'reserved_rials' => 'integer',
            'invoiced_rials' => 'integer',
            'overdue_rials' => 'integer',
            'manually_blocked' => 'boolean',
        ];
    }
}
