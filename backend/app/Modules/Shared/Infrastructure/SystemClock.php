<?php

declare(strict_types=1);

namespace Modules\Shared\Infrastructure;

use DateTimeImmutable;
use DateTimeZone;
use Modules\Shared\Domain\Clock;

final class SystemClock implements Clock
{
    /** همیشه UTC. تبدیل به تقویم جلالی کار مرز نمایش است، نه دامنه. */
    public function now(): DateTimeImmutable
    {
        return new DateTimeImmutable('now', new DateTimeZone('UTC'));
    }
}
