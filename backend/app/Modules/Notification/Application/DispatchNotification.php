<?php

declare(strict_types=1);

namespace Modules\Notification\Application;

use Modules\Notification\Application\Ports\ChannelDriver;
use Modules\Notification\Application\Ports\DeliveryLog;
use Modules\Notification\Contracts\Notifier;
use Modules\Shared\Domain\DealerId;
use Throwable;

/**
 * رویداد ← قالب ← کانال ← لاگ تحویل.
 *
 * خطای یک کانال نباید بقیه را متوقف کند و مطلقاً نباید عملیات اصلی
 * (ثبت سفارش، صدور فاکتور) را بترکاند — اعلان یک اثر جانبی است.
 */
final class DispatchNotification implements Notifier
{
    /** @param iterable<ChannelDriver> $drivers */
    public function __construct(
        private readonly iterable $drivers,
        private readonly NotificationTemplates $templates,
        private readonly DeliveryLog $log,
    ) {}

    public function notifyDealer(DealerId $dealer, string $event, array $data = []): void
    {
        $template = $this->templates->for($event);

        if ($template === null) {
            return;
        }

        foreach ($this->drivers as $driver) {
            if (! in_array($driver->channel(), $template->channels, true)) {
                continue;
            }

            $this->deliver($driver, $dealer, $event, $template->render($data));
        }
    }

    /** @param array{subject:string, body:string} $rendered */
    private function deliver(ChannelDriver $driver, DealerId $dealer, string $event, array $rendered): void
    {
        $delivery = $this->log->queued(
            $dealer,
            $event,
            $driver->channel()->value,
            $rendered['subject'],
            $rendered['body'],
        );

        try {
            $this->log->sent($delivery, $driver->send(
                (string) $dealer->value,
                $rendered['subject'],
                $rendered['body'],
            ));
        } catch (Throwable $e) {
            $this->log->failed($delivery, $e->getMessage());
        }
    }
}
