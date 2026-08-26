<?php

declare(strict_types=1);

namespace Modules\Warranty\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class RepairRequestModel extends Model
{
    use BelongsToDealer;

    protected $table = 'repair_requests';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'reference';
    }
}
