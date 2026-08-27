<?php

declare(strict_types=1);

namespace Modules\Rebate\Application\Ports;

use Modules\Rebate\Domain\RebateLadder;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

interface RebateLedger
{
    public function ladderFor(DealerId $dealer): ?RebateLadder;

    public function volumeFor(DealerId $dealer, string $periodKey): Money;

    public function addVolume(DealerId $dealer, string $periodKey, Money $amount, OrderId $order): void;

    public function recordAccrual(DealerId $dealer, string $periodKey, Money $accrued): void;

    public function settle(DealerId $dealer, string $periodKey): Money;
}
