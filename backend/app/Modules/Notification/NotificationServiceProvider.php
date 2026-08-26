<?php

declare(strict_types=1);

namespace Modules\Notification;

use Illuminate\Support\Facades\Event;
use Modules\Notification\Application\DispatchNotification;
use Modules\Notification\Application\NotificationTemplates;
use Modules\Notification\Application\Ports\DeliveryLog;
use Modules\Notification\Contracts\Notifier;
use Modules\Notification\Infrastructure\EloquentDeliveryLog;
use Modules\Notification\Infrastructure\InAppDriver;
use Modules\Notification\Infrastructure\LogSmsDriver;
use Modules\Notification\Listeners\NotifyOnOrderEvents;
use Modules\Ordering\Events\OrderDelivered;
use Modules\Ordering\Events\OrderPlaced;
use Modules\Shared\Support\ModuleServiceProvider;

final class NotificationServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->singleton(NotificationTemplates::class);
        $this->app->bind(DeliveryLog::class, EloquentDeliveryLog::class);

        $this->app->bind(Notifier::class, fn ($app) => new DispatchNotification(
            drivers: [new InAppDriver, new LogSmsDriver],
            templates: $app->make(NotificationTemplates::class),
            log: $app->make(DeliveryLog::class),
        ));
    }

    protected function subscribe(): void
    {
        Event::listen(OrderPlaced::class, [NotifyOnOrderEvents::class, 'handlePlaced']);
        Event::listen(OrderDelivered::class, [NotifyOnOrderEvents::class, 'handleDelivered']);
    }
}
