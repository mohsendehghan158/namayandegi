<?php

declare(strict_types=1);

namespace Modules\Notification\Contracts;

use Modules\Shared\Domain\DealerId;

interface Notifier
{
    /** @param array<string, scalar|null> $data */
    public function notifyDealer(DealerId $dealer, string $event, array $data = []): void;
}
