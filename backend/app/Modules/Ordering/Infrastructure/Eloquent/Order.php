<?php

declare(strict_types=1);

namespace Modules\Ordering\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\Ordering\Database\Factories\OrderFactory;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Shared\Database\Concerns\BelongsToDealer;
use Modules\Shared\Domain\OrderId;

final class Order extends Model
{
    /** @use HasFactory<OrderFactory> */
    use BelongsToDealer, HasFactory;

    protected $table = 'orders';

    protected $guarded = [];

    public function lines(): HasMany
    {
        return $this->hasMany(OrderLineModel::class, 'order_id');
    }

    public function transitions(): HasMany
    {
        return $this->hasMany(OrderTransitionModel::class, 'order_id');
    }

    public function getRouteKeyName(): string
    {
        return 'number';
    }

    public function orderId(): OrderId
    {
        return OrderId::from((int) $this->id);
    }

    public function status(): OrderStatus
    {
        return OrderStatus::from($this->getAttribute('status'));
    }

    protected function casts(): array
    {
        return [
            'subtotal_rials' => 'integer',
            'discount_rials' => 'integer',
            'total_rials' => 'integer',
            'placed_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): OrderFactory
    {
        return OrderFactory::new();
    }
}
