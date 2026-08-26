<?php

declare(strict_types=1);

namespace Modules\Shared\Support;

use Modules\Shared\Domain\DealerId;
use RuntimeException;

/**
 * «کاربر فعلی به کدام نمایندگی نگاه می‌کند؟»
 *
 * تنها منبع پاسخ این سؤال. کنترلرها نباید dealer_id را از درخواست بخوانند —
 * از این کلاس بگیرند تا محدودسازی دید یک‌جا و قابل ممیزی بماند.
 */
final class DealerContext
{
    private ?DealerId $dealer = null;

    private bool $staff = false;

    public function actAsDealer(DealerId $dealer): void
    {
        $this->dealer = $dealer;
        $this->staff = false;
    }

    public function actAsStaff(): void
    {
        $this->dealer = null;
        $this->staff = true;
    }

    public function isDealer(): bool
    {
        return $this->dealer instanceof DealerId;
    }

    public function isStaff(): bool
    {
        return $this->staff;
    }

    public function dealerOrNull(): ?DealerId
    {
        return $this->dealer;
    }

    public function dealer(): DealerId
    {
        return $this->dealer ?? throw new RuntimeException(
            'این مسیر به دامنهٔ یک نمایندگی نیاز دارد ولی زمینهٔ نمایندگی تنظیم نشده است.'
        );
    }
}
