<?php

declare(strict_types=1);

namespace Modules\Notification\Infrastructure;

use Modules\Notification\Application\Ports\ChannelDriver;
use Modules\Notification\Contracts\Channel;

final class InAppDriver implements ChannelDriver
{
    public function channel(): Channel
    {
        return Channel::InApp;
    }

    public function send(string $recipient, string $subject, string $body): string
    {
        // اعلان درون‌سامانه‌ای همان ردیف لاگ تحویل است؛ چیزی جای دیگری نمی‌رود.
        return 'in-app';
    }
}
