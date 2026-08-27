<?php

declare(strict_types=1);

namespace Modules\Catalog\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Catalog\Database\Factories\ProductFactory;
use Modules\Shared\Domain\ProductId;

final class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    protected $table = 'products';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'sku';
    }

    public function productId(): ProductId
    {
        return ProductId::from((int) $this->id);
    }

    protected function casts(): array
    {
        return [
            'active' => 'boolean',
            'attributes_json' => 'array',
            'synced_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): ProductFactory
    {
        return ProductFactory::new();
    }
}
