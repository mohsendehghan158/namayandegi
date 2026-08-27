<?php

declare(strict_types=1);

namespace Modules\Credit\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

/** فقط افزودنی. هیچ جای کد این مدل را update یا delete نمی‌کند. */
final class CreditLedgerEntryModel extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'credit_ledger_entries';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'delta_rials' => 'integer',
            'free_after_rials' => 'integer',
            'meta' => 'array',
        ];
    }
}
