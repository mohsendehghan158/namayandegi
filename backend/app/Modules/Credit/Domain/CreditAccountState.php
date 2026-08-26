<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

use Modules\Shared\Domain\DealerId;

/** عکس لحظه‌ای حساب اعتباری، همان‌طور که زیر قفل خوانده شده است. */
final readonly class CreditAccountState
{
    public function __construct(
        public DealerId $dealer,
        public CreditPosition $position,
        public bool $manuallyBlocked,
        public ?BlockReason $blockReason = null,
    ) {}
}
