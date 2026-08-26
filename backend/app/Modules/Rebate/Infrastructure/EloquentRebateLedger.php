<?php

declare(strict_types=1);

namespace Modules\Rebate\Infrastructure;

use Illuminate\Support\Facades\DB;
use Modules\Rebate\Application\Ports\RebateLedger;
use Modules\Rebate\Domain\RebateLadder;
use Modules\Rebate\Domain\RebateTier;
use Modules\Rebate\Infrastructure\Eloquent\RebatePeriodModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

final class EloquentRebateLedger implements RebateLedger
{
    private const string DEFAULT_LADDER = 'default';

    public function ladderFor(DealerId $dealer): ?RebateLadder
    {
        $rows = DB::table('rebate_tiers')
            ->where('ladder_code', self::DEFAULT_LADDER)
            ->orderBy('from_rials')
            ->get();

        if ($rows->isEmpty()) {
            return null;
        }

        return new RebateLadder($rows->map(fn ($row) => new RebateTier(
            label: (string) $row->label,
            fromVolume: Money::rials((int) $row->from_rials),
            percent: (float) $row->percent,
        ))->all());
    }

    public function volumeFor(DealerId $dealer, string $periodKey): Money
    {
        return Money::rials((int) ($this->period($dealer, $periodKey)?->volume_rials ?? 0));
    }

    public function addVolume(DealerId $dealer, string $periodKey, Money $amount, OrderId $order): void
    {
        $period = RebatePeriodModel::query()->withoutDealerScope()->firstOrCreate(
            ['dealer_id' => $dealer->value, 'period_key' => $periodKey],
            ['ladder_code' => self::DEFAULT_LADDER, 'volume_rials' => 0, 'accrued_rials' => 0],
        );

        $period->increment('volume_rials', $amount->rials);

        DB::table('rebate_volume_entries')->insert([
            'dealer_id' => $dealer->value,
            'period_key' => $periodKey,
            'order_id' => $order->value,
            'amount_rials' => $amount->rials,
            'created_at' => now(),
        ]);
    }

    public function recordAccrual(DealerId $dealer, string $periodKey, Money $accrued): void
    {
        RebatePeriodModel::query()->withoutDealerScope()
            ->where('dealer_id', $dealer->value)
            ->where('period_key', $periodKey)
            ->update(['accrued_rials' => $accrued->rials, 'updated_at' => now()]);
    }

    public function settle(DealerId $dealer, string $periodKey): Money
    {
        $period = $this->period($dealer, $periodKey);

        if ($period === null || $period->settled_at !== null) {
            return Money::zero();
        }

        $period->forceFill(['settled_at' => now()])->save();

        return Money::rials((int) $period->accrued_rials);
    }

    private function period(DealerId $dealer, string $periodKey): ?RebatePeriodModel
    {
        return RebatePeriodModel::query()->withoutDealerScope()
            ->where('dealer_id', $dealer->value)
            ->where('period_key', $periodKey)
            ->first();
    }
}
