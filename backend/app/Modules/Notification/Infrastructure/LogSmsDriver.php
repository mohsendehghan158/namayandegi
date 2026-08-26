<?php

declare(strict_types=1);

namespace Modules\Notification\Infrastructure;

use Illuminate\Support\Facades\Log;
use Modules\Notification\Application\Ports\ChannelDriver;
use Modules\Notification\Contracts\Channel;

/**
 * بدل پیامک تا وقتی قرارداد ارائه‌دهنده بسته شود.
 *
 * عمداً یک درایور جداست و نه یک if داخل کد ارسال: جایگزینی‌اش با درایور
 * واقعی یک خط در ServiceProvider است.
 */
final class LogSmsDriver implements ChannelDriver
{
    public function channel(): Channel
    {
        return Channel::Sms;
    }

    public function send(string $recipient, string $subject, string $body): string
    {
        Log::channel('stack')->info('پیامک (بدل)', compact('recipient', 'subject', 'body'));

        return 'log-'.substr(sha1($recipient.$body), 0, 12);
    }
}
