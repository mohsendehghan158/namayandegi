<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

use Modules\Shared\Domain\Money;

final readonly class AllocationPlan
{
    /** @param list<Allocation> $allocations */
    public function __construct(
        public array $allocations,
        public Money $unallocated,
    ) {}

    public function allocatedTotal(): Money
    {
        return Money::sum(...array_map(fn (Allocation $a) => $a->amount, $this->allocations));
    }

    public function hasCredit(): bool
    {
        return $this->unallocated->rials > 0;
    }
}
