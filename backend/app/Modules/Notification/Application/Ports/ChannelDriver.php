<?php

declare(strict_types=1);

namespace Modules\Notification\Application\Ports;

use Modules\Notification\Contracts\Channel;

interface ChannelDriver
{
    public function channel(): Channel;

    /** @return string شناسهٔ تحویل نزد ارائه‌دهنده، برای پیگیری */
    public function send(string $recipient, string $subject, string $body): string;
}
