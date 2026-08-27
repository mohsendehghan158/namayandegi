<?php

declare(strict_types=1);

namespace Modules\Quota\Application;

use Modules\Quota\Application\Ports\QuotaAllocations;
use Modules\Quota\Contracts\QuotaService;
use Modules\Quota\Contracts\QuotaVerdict;
use Modules\Quota\Domain\QuotaDecision;
use Modules\Quota\Domain\QuotaPeriod;
use Modules\Quota\Domain\QuotaPolicy;
use Modules\Shared\Domain\Clock;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\ProductId;

final class PublishedQuotaService implements QuotaService
{
    public function __construct(
        private readonly QuotaAllocations $allocations,
        private readonly QuotaPolicy $policy,
        private readonly Clock $clock,
        private readonly QuotaPeriod $period = QuotaPeriod::Monthly,
    ) {}

    public function check(DealerId $dealer, ProductId $product, int $quantity): QuotaVerdict
    {
        $allocation = $this->allocations->find($dealer, $product, $this->periodKey());

        return $this->toVerdict($this->policy->decide($allocation, $quantity), $allocation === null);
    }

    public function consume(DealerId $dealer, ProductId $product, int $quantity, OrderId $order): QuotaVerdict
    {
        $periodKey = $this->periodKey();

        $allocation = $this->allocations->lockForUpdate($dealer, $product, $periodKey);
        $decision = $this->policy->decide($allocation, $quantity);

        if ($decision->allowed && $allocation !== null) {
            $this->allocations->recordConsumption($dealer, $product, $periodKey, $quantity, $order);
        }

        return $this->toVerdict($decision, $allocation === null);
    }

    public function release(DealerId $dealer, ProductId $product, int $quantity, OrderId $order): void
    {
        if ($this->allocations->find($dealer, $product, $this->periodKey()) === null) {
            return;
        }

        $this->allocations->recordConsumption($dealer, $product, $this->periodKey(), -$quantity, $order);
    }

    public function remainingFor(DealerId $dealer, ProductId $product): ?int
    {
        return $this->allocations->find($dealer, $product, $this->periodKey())?->remaining();
    }

    private function periodKey(): string
    {
        return $this->period->keyFor($this->clock->now());
    }

    private function toVerdict(QuotaDecision $decision, bool $unlimited): QuotaVerdict
    {
        return new QuotaVerdict(
            allowed: $decision->allowed,
            requiresApproval: $decision->requiresApproval,
            remaining: $unlimited ? null : $decision->remaining,
            shortfall: $decision->shortfall,
        );
    }
}
