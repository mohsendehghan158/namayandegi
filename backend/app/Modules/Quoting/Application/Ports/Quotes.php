<?php

declare(strict_types=1);

namespace Modules\Quoting\Application\Ports;

use Modules\Quoting\Domain\QuoteStatus;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\QuoteId;
use Modules\Shared\Domain\UserId;

interface Quotes
{
    /** @param list<array{product_id:int,sku:string,name:string,quantity:int,list_unit_price_rials:int,cost_unit_rials:int}> $lines */
    public function open(DealerId $dealer, array $lines, ?string $paymentTerm, UserId $requestedBy): QuoteId;

    public function statusOf(QuoteId $quote): QuoteStatus;

    public function dealerOf(QuoteId $quote): DealerId;

    /** @param array<int, int> $offers شناسهٔ ردیف ← قیمت پیشنهادی */
    public function applyOffers(QuoteId $quote, array $offers, UserId $pricedBy): void;

    public function changeStatus(QuoteId $quote, QuoteStatus $to): void;

    public function addMessage(QuoteId $quote, UserId $author, string $side, string $body): void;

    /** @return list<array{product_id:int,quantity:int}> */
    public function orderLinesFor(QuoteId $quote): array;

    public function markConverted(QuoteId $quote, int $orderId): void;
}
