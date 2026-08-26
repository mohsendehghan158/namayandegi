<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Pricing\Database\Factories\PriceListFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class PriceListModel extends Model
{
    /** @use HasFactory<PriceListFactory> */
    use HasFactory;

    protected $table = 'price_lists';

    protected $guarded = [];

    public function items(): HasMany
    {
        return $this->hasMany(PriceListItemModel::class, 'price_list_id');
    }

    protected function casts(): array
    {
        return [
            'active' => 'boolean',
            'effective_from' => 'immutable_datetime',
            'effective_to' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): PriceListFactory
    {
        return PriceListFactory::new();
    }
}
