<?php

declare(strict_types=1);

namespace Modules\Invoicing\Application\Ports;

use DateTimeImmutable;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

interface Invoices
{
    public function nextNumber(): string;

    /**
     * فاکتور و ردیف «قصد ارسال» با هم نوشته می‌شوند.
     *
     * @param  list<array{product_id:int,sku:string,name:string}>  $lineRefs  ارجاع ردیف‌ها به کاتالوگ
     */
    public function store(
        DealerId $dealer,
        OrderId $order,
        TaxInvoicePayload $payload,
        array $lineRefs,
        ?DateTimeImmutable $dueAt,
    ): InvoiceId;

    public function grossOf(InvoiceId $invoice): Money;
}
