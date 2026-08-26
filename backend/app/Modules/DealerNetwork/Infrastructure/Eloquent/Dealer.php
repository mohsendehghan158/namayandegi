<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\DealerNetwork\Database\Factories\DealerFactory;
use Modules\Shared\Domain\DealerId;

final class Dealer extends Model
{
    /** @use HasFactory<DealerFactory> */
    use HasFactory;

    protected $table = 'dealers';

    protected $guarded = [];

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'dealer_id');
    }

    public function id(): DealerId
    {
        return DealerId::from((int) $this->id);
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    protected function casts(): array
    {
        return ['joined_at' => 'immutable_date'];
    }

    protected static function newFactory(): DealerFactory
    {
        return DealerFactory::new();
    }
}
