<?php

declare(strict_types=1);

namespace Modules\Payments\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Payments\Database\Factories\ChequeFactory;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class ChequeModel extends Model
{
    /** @use HasFactory<ChequeFactory> */
    use BelongsToDealer, HasFactory;

    protected $table = 'cheques';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'sayad_id';
    }

    protected function casts(): array
    {
        return [
            'amount_rials' => 'integer',
            'due_at' => 'immutable_date',
            'inquired_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): ChequeFactory
    {
        return ChequeFactory::new();
    }
}
