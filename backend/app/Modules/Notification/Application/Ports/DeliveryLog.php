<?php

declare(strict_types=1);

namespace Modules\Notification\Application\Ports;

use Modules\Shared\Domain\DealerId;

interface DeliveryLog
{
    /** @return int شناسهٔ ردیف تحویل */
    public function queued(DealerId $dealer, string $event, string $channel, string $subject, string $body): int;

    public function sent(int $deliveryId, string $reference): void;

    public function failed(int $deliveryId, string $error): void;
}
