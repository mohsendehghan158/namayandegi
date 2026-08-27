<?php

declare(strict_types=1);

namespace Modules\Warranty\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class SerialModel extends Model
{
    protected $table = 'serials';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'serial';
    }

    protected function casts(): array
    {
        return ['shipped_at' => 'immutable_date'];
    }
}
