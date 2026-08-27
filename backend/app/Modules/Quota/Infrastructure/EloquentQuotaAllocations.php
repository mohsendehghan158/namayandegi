<?php

declare(strict_types=1);

namespace Modules\Quota\Infrastructure;

use Illuminate\Support\Facades\DB;
use Modules\Quota\Application\Ports\QuotaAllocations;
use Modules\Quota\Domain\ExhaustionBehaviour;
use Modules\Quota\Domain\QuotaAllocation;
use Modules\Quota\Infrastructure\Eloquent\QuotaAllocationModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\ProductId;
use RuntimeException;

final class EloquentQuotaAllocations implements QuotaAllocations
{
    public function find(DealerId $dealer, ProductId $product, string $periodKey): ?QuotaAllocation
    {
        return $this->toAllocation($this->query($dealer, $product, $periodKey)->first());
    }

    public function lockForUpdate(DealerId $dealer, ProductId $product, string $periodKey): ?QuotaAllocation
    {
        return $this->toAllocation($this->query($dealer, $product, $periodKey)->lockForUpdate()->first());
    }

    public function recordConsumption(
        DealerId $dealer,
        ProductId $product,
        string $periodKey,
        int $quantity,
        OrderId $order,
    ): void {
        $row = $this->query($dealer, $product, $periodKey)->first()
            ?? throw new RuntimeException('برای این کالا و دوره تخصیص سهمیه‌ای وجود ندارد.');

        $row->increment('consumed_qty', $quantity);

        DB::table('quota_ledger_entries')->insert([
            'dealer_id' => $dealer->value,
            'product_id' => $product->value,
            'period_key' => $periodKey,
            'quantity' => $quantity,
            'order_id' => $order->value,
            'created_at' => now(),
        ]);
    }

    public function allocate(
        DealerId $dealer,
        ProductId $product,
        string $periodKey,
        int $quantity,
        string $behaviour,
    ): void {
        QuotaAllocationModel::query()->updateOrCreate(
            [
                'dealer_id' => $dealer->value,
                'product_id' => $product->value,
                'period_key' => $periodKey,
            ],
            [
                'allocated_qty' => $quantity,
                'behaviour' => $behaviour,
            ],
        );
    }

    private function query(DealerId $dealer, ProductId $product, string $periodKey)
    {
        return QuotaAllocationModel::query()
            ->where('dealer_id', $dealer->value)
            ->where('product_id', $product->value)
            ->where('period_key', $periodKey);
    }

    private function toAllocation(?QuotaAllocationModel $row): ?QuotaAllocation
    {
        return $row === null ? null : new QuotaAllocation(
            allocated: (int) $row->allocated_qty,
            consumed: (int) $row->consumed_qty,
            behaviour: ExhaustionBehaviour::from($row->behaviour),
        );
    }
}
