<?php

declare(strict_types=1);

namespace Modules\Notification\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Notification\Database\Factories\NotificationDeliveryFactory;
use Modules\Shared\Database\Concerns\BelongsToDealer;

final class NotificationDeliveryModel extends Model
{
    /** @use HasFactory<NotificationDeliveryFactory> */
    use BelongsToDealer, HasFactory;

    protected $table = 'notification_deliveries';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['sent_at' => 'immutable_datetime', 'read_at' => 'immutable_datetime'];
    }

    protected static function newFactory(): NotificationDeliveryFactory
    {
        return NotificationDeliveryFactory::new();
    }
}
