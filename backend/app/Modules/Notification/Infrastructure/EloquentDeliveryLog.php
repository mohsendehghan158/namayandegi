<?php

declare(strict_types=1);

namespace Modules\Notification\Infrastructure;

use Modules\Notification\Application\Ports\DeliveryLog;
use Modules\Notification\Infrastructure\Eloquent\NotificationDeliveryModel;
use Modules\Shared\Domain\DealerId;

final class EloquentDeliveryLog implements DeliveryLog
{
    public function queued(DealerId $dealer, string $event, string $channel, string $subject, string $body): int
    {
        return (int) NotificationDeliveryModel::query()->create([
            'dealer_id' => $dealer->value,
            'event' => $event,
            'channel' => $channel,
            'subject' => $subject,
            'body' => $body,
            'status' => 'queued',
        ])->id;
    }

    public function sent(int $deliveryId, string $reference): void
    {
        NotificationDeliveryModel::query()->withoutDealerScope()->whereKey($deliveryId)->update([
            'status' => 'sent',
            'reference' => $reference,
            'sent_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function failed(int $deliveryId, string $error): void
    {
        NotificationDeliveryModel::query()->withoutDealerScope()->whereKey($deliveryId)->update([
            'status' => 'failed',
            'error' => $error,
            'updated_at' => now(),
        ]);
    }
}
