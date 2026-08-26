<?php

declare(strict_types=1);

namespace Modules\Notification\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use LogicException;
use Modules\Notification\Contracts\Channel;
use Modules\Notification\Infrastructure\Eloquent\NotificationDeliveryModel;

/** @extends Factory<NotificationDeliveryModel> */
final class NotificationDeliveryFactory extends Factory
{
    protected $model = NotificationDeliveryModel::class;

    public function definition(): array
    {
        return [
            'dealer_id' => fn () => throw new LogicException('برای ساختن اعلان، forDealer() را صدا بزنید.'),
            'event' => 'order.placed',
            'channel' => Channel::InApp->value,
            'subject' => 'اعلان آزمایشی',
            'body' => 'متن اعلان آزمایشی.',
            'status' => 'sent',
            'sent_at' => now(),
        ];
    }

    public function forDealer(int $dealerId): self
    {
        return $this->state(fn () => ['dealer_id' => $dealerId]);
    }
}
