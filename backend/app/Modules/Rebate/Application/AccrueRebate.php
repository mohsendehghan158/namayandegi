<?php

declare(strict_types=1);

namespace Modules\Rebate\Application;

use Illuminate\Support\Facades\DB;
use Modules\Rebate\Application\Ports\RebateLedger;
use Modules\Shared\Domain\Clock;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * تعهد پاداش پس از هر تحویل بازمحاسبه می‌شود.
 *
 * چون نرخ عطف‌به‌ماسبق است، افزودن حجم یعنی *کل* پاداش دوره عوض می‌شود —
 * پس همیشه از نو حساب می‌شود، نه اینکه دلتا رویش جمع شود.
 */
final class AccrueRebate
{
    public function __construct(
        private readonly RebateLedger $ledger,
        private readonly Clock $clock,
    ) {}

    public function __invoke(DealerId $dealer, Money $amount, OrderId $order): void
    {
        $ladder = $this->ledger->ladderFor($dealer);

        if ($ladder === null) {
            return;
        }

        $periodKey = $this->clock->now()->format('Y');

        DB::transaction(function () use ($dealer, $amount, $order, $periodKey, $ladder): void {
            $this->ledger->addVolume($dealer, $periodKey, $amount, $order);

            $volume = $this->ledger->volumeFor($dealer, $periodKey);

            $this->ledger->recordAccrual($dealer, $periodKey, $ladder->accrualFor($volume));
        });
    }
}
