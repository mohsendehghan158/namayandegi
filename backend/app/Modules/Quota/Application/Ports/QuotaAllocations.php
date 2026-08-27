<?php

declare(strict_types=1);

namespace Modules\Quota\Application\Ports;

use Modules\Quota\Domain\QuotaAllocation;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\ProductId;

interface QuotaAllocations
{
    public function find(DealerId $dealer, ProductId $product, string $periodKey): ?QuotaAllocation;

    /** خواندن با قفل ردیف؛ باید داخل تراکنش باشد. */
    public function lockForUpdate(DealerId $dealer, ProductId $product, string $periodKey): ?QuotaAllocation;

    public function recordConsumption(
        DealerId $dealer,
        ProductId $product,
        string $periodKey,
        int $quantity,
        OrderId $order,
    ): void;

    public function allocate(
        DealerId $dealer,
        ProductId $product,
        string $periodKey,
        int $quantity,
        string $behaviour,
    ): void;
}
