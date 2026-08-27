<?php

declare(strict_types=1);

namespace Modules\Quoting\Infrastructure;

use Modules\Quoting\Application\Ports\QuoteCosts;
use Modules\Quoting\Application\Ports\Quotes;
use Modules\Quoting\Application\QuoteLineCost;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Quoting\Infrastructure\Eloquent\QuoteLineModel;
use Modules\Quoting\Infrastructure\Eloquent\QuoteMessageModel;
use Modules\Quoting\Infrastructure\Eloquent\QuoteModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;
use Modules\Shared\Domain\QuoteId;
use Modules\Shared\Domain\UserId;
use RuntimeException;

final class EloquentQuotes implements QuoteCosts, Quotes
{
    private const int VALID_FOR_DAYS = 7;

    public function open(DealerId $dealer, array $lines, ?string $paymentTerm, UserId $requestedBy): QuoteId
    {
        $quote = QuoteModel::query()->create([
            'dealer_id' => $dealer->value,
            'number' => 'RFQ-'.now()->format('Ym').'-'.str_pad(
                (string) (QuoteModel::query()->withoutDealerScope()->count() + 1), 5, '0', STR_PAD_LEFT
            ),
            'status' => QuoteStatus::Requested->value,
            'payment_term' => $paymentTerm,
            'requested_by_user_id' => $requestedBy->value,
            'expires_at' => now()->addDays(self::VALID_FOR_DAYS),
        ]);

        foreach ($lines as $line) {
            QuoteLineModel::query()->create([
                'quote_id' => $quote->id,
                'product_id' => $line['product_id'],
                'sku' => $line['sku'],
                'name' => $line['name'],
                'quantity' => $line['quantity'],
                'list_unit_price_rials' => $line['list_unit_price_rials'],
                'cost_unit_rials' => $line['cost_unit_rials'],
            ]);
        }

        return $quote->quoteId();
    }

    public function statusOf(QuoteId $quote): QuoteStatus
    {
        return $this->find($quote)->status();
    }

    public function dealerOf(QuoteId $quote): DealerId
    {
        return $this->find($quote)->dealerId();
    }

    public function applyOffers(QuoteId $quote, array $offers, UserId $pricedBy): void
    {
        foreach ($offers as $lineId => $price) {
            QuoteLineModel::query()
                ->where('quote_id', $quote->value)
                ->whereKey($lineId)
                ->update(['offered_unit_price_rials' => $price, 'updated_at' => now()]);
        }

        $total = QuoteLineModel::query()
            ->where('quote_id', $quote->value)
            ->get()
            ->sum(fn (QuoteLineModel $l) => (int) $l->offered_unit_price_rials * (int) $l->quantity);

        $this->find($quote)->forceFill([
            'priced_by_user_id' => $pricedBy->value,
            'total_rials' => $total,
        ])->save();
    }

    public function changeStatus(QuoteId $quote, QuoteStatus $to): void
    {
        $row = $this->find($quote);

        if (! $row->status()->can($to)) {
            throw new RuntimeException("گذار استعلام از «{$row->status()->label()}» به «{$to->label()}» مجاز نیست.");
        }

        $row->forceFill(['status' => $to->value])->save();
    }

    public function addMessage(QuoteId $quote, UserId $author, string $side, string $body): void
    {
        QuoteMessageModel::query()->create([
            'quote_id' => $quote->value,
            'author_user_id' => $author->value,
            'author_side' => $side,
            'body' => $body,
        ]);
    }

    public function orderLinesFor(QuoteId $quote): array
    {
        return QuoteLineModel::query()
            ->where('quote_id', $quote->value)
            ->get()
            ->map(fn (QuoteLineModel $l) => [
                'product_id' => (int) $l->product_id,
                'quantity' => (int) $l->quantity,
            ])
            ->values()
            ->all();
    }

    public function markConverted(QuoteId $quote, int $orderId): void
    {
        $this->changeStatus($quote, QuoteStatus::Converted);

        $this->find($quote)->forceFill(['converted_order_id' => $orderId])->save();
    }

    public function linesOf(QuoteId $quote): array
    {
        $costs = [];

        foreach (QuoteLineModel::query()->where('quote_id', $quote->value)->get() as $line) {
            $costs[(int) $line->id] = new QuoteLineCost(
                product: ProductId::from((int) $line->product_id),
                quantity: (int) $line->quantity,
                listPrice: Money::rials((int) $line->list_unit_price_rials),
                cost: Money::rials((int) $line->cost_unit_rials),
            );
        }

        return $costs;
    }

    private function find(QuoteId $quote): QuoteModel
    {
        return QuoteModel::query()->withoutDealerScope()->find($quote->value)
            ?? throw new RuntimeException("استعلام {$quote->value} یافت نشد.");
    }
}
