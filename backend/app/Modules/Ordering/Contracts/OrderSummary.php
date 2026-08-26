<?php

declare(strict_types=1);

namespace Modules\Ordering\Contracts;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

final readonly class OrderSummary
{
    /** @param list<array{product_id:int,sku:string,name:string,quantity:int,unit_price_rials:int,discount_rials:int}> $invoiceLines */
    public function __construct(
        public OrderId $id,
        public DealerId $dealer,
        public string $number,
        public string $status,
        public Money $total,
        public int $paymentTermDays,
        public array $invoiceLines,
    ) {}
}
