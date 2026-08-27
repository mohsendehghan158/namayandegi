<?php

declare(strict_types=1);

namespace Modules\Quoting\Application;

use Illuminate\Support\Facades\DB;
use Modules\Quoting\Application\Ports\QuoteCosts;
use Modules\Quoting\Application\Ports\Quotes;
use Modules\Quoting\Domain\BelowFloor;
use Modules\Quoting\Domain\PriceFloor;
use Modules\Quoting\Domain\QuoteLineOffer;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\QuoteId;
use Modules\Shared\Domain\UserId;

/**
 * کارشناس قیمت می‌گذارد.
 *
 * کف مجاز اینجا بررسی می‌شود، نه در فرم: کارشناسی که از API استفاده کند
 * یا فرم را دور بزند هم باید به همان دیوار بخورد.
 */
final class PriceQuoteLines
{
    public function __construct(
        private readonly Quotes $quotes,
        private readonly QuoteCosts $costs,
        private readonly PriceFloor $floor,
    ) {}

    /** @param array<int, int> $offers شناسهٔ ردیف ← قیمت پیشنهادی به ریال */
    public function __invoke(QuoteId $quote, array $offers, UserId $pricedBy): void
    {
        $status = $this->quotes->statusOf($quote);

        if (! $status->can(QuoteStatus::Priced)) {
            throw new \DomainException("استعلام در وضعیت «{$status->label()}» قابل قیمت‌گذاری نیست.");
        }

        foreach ($this->costs->linesOf($quote) as $lineId => $line) {
            if (! array_key_exists($lineId, $offers)) {
                continue;
            }

            $offer = new QuoteLineOffer(
                product: $line->product,
                quantity: $line->quantity,
                listPrice: $line->listPrice,
                offeredPrice: Money::rials($offers[$lineId]),
                cost: $line->cost,
            );

            if ($offer->isBelowFloor($this->floor)) {
                throw new BelowFloor(
                    $line->product->value,
                    $this->floor->forCost($line->cost),
                    $offer->offeredPrice,
                );
            }
        }

        DB::transaction(function () use ($quote, $offers, $pricedBy): void {
            $this->quotes->applyOffers($quote, $offers, $pricedBy);
            $this->quotes->changeStatus($quote, QuoteStatus::Priced);
        });
    }
}
