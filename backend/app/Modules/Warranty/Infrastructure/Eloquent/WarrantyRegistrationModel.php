<?php

declare(strict_types=1);

namespace Modules\Warranty\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class WarrantyRegistrationModel extends Model
{
    use BelongsToDealer;

    protected $table = 'warranty_registrations';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'registered_at' => 'immutable_date',
            'expires_at' => 'immutable_date',
        ];
    }

    public function isActive(): bool
    {
        return $this->expires_at === null || $this->expires_at->isFuture();
    }
}
