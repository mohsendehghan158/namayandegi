<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Illuminate\Support\Facades\Event;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Events\CreditBlockReleased;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

/**
 * آزادسازی بلاک دستی.
 *
 * $reason نه اختیاری است و نه nullable: قاعدهٔ «هر آزادسازی باید دلیل و
 * کاربر ثبت کند» به‌جای اتکا به یک listener، در امضای تابع نشسته است.
 * فراموش‌کردنش خطای زمان تحلیل ایستا است، نه یک ردیف خالی در گزارش ممیزی
 * که سه ماه بعد کشف می‌شود.
 */
final class ReleaseCreditBlock
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(DealerId $dealer, Reason $reason, UserId $actor): void
    {
        $this->accounts->setManualBlock($dealer, false, $reason, $actor);

        Event::dispatch(new CreditBlockReleased($dealer, $reason, $actor));
    }
}
