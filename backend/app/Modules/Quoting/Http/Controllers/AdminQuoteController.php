<?php

declare(strict_types=1);

namespace Modules\Quoting\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Quoting\Application\PriceQuoteLines;
use Modules\Quoting\Domain\BelowFloor;
use Modules\Quoting\Domain\PriceFloor;
use Modules\Quoting\Domain\QuoteLineOffer;
use Modules\Quoting\Infrastructure\Eloquent\QuoteLineModel;
use Modules\Quoting\Infrastructure\Eloquent\QuoteModel;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;

/**
 * صفحهٔ کارشناس: کف قیمت مجاز و حاشیهٔ هر ردیف، کنار قیمت پیشنهادی.
 */
final class AdminQuoteController
{
    public function __construct(private readonly PriceFloor $floor) {}

    public function index(Request $request): array
    {
        $quotes = QuoteModel::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 25), 100));

        return [
            'data' => $quotes->getCollection()->map(fn (QuoteModel $q) => [
                'id' => $q->id,
                'number' => $q->number,
                'dealer_id' => $q->dealer_id,
                'status' => $q->status,
                'status_label' => $q->status()->label(),
                'total' => $q->total_rials,
            ])->all(),
            'meta' => ['total' => $quotes->total()],
        ];
    }

    public function show(QuoteModel $quote): array
    {
        $quote->load('lines');

        return [
            'data' => [
                'id' => $quote->id,
                'number' => $quote->number,
                'dealer_id' => $quote->dealer_id,
                'status' => $quote->status,
                'status_label' => $quote->status()->label(),
                'lines' => $quote->lines->map(function (QuoteLineModel $line) {
                    $offered = Money::rials((int) ($line->offered_unit_price_rials ?? $line->list_unit_price_rials));
                    $cost = Money::rials((int) $line->cost_unit_rials);

                    $offer = new QuoteLineOffer(
                        product: ProductId::from((int) $line->product_id),
                        quantity: (int) $line->quantity,
                        listPrice: Money::rials((int) $line->list_unit_price_rials),
                        offeredPrice: $offered,
                        cost: $cost,
                    );

                    return [
                        'id' => $line->id,
                        'sku' => $line->sku,
                        'name' => $line->name,
                        'quantity' => $line->quantity,
                        'list_unit_price' => $line->list_unit_price_rials,
                        'offered_unit_price' => $line->offered_unit_price_rials,
                        'floor_unit_price' => $this->floor->forCost($cost)->rials,
                        'margin_percent' => $offer->marginPercent($this->floor),
                        'discount_percent' => $offer->discountFromList(),
                        'below_floor' => $offer->isBelowFloor($this->floor),
                    ];
                })->all(),
            ],
        ];
    }

    public function price(Request $request, QuoteModel $quote, PriceQuoteLines $price): JsonResponse
    {
        $validated = $request->validate([
            'offers' => ['required', 'array', 'min:1'],
            'offers.*' => ['required', 'integer', 'min:0'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            $price($quote->quoteId(), $validated['offers'], $request->user()->userId());
        } catch (BelowFloor $e) {
            return new JsonResponse([
                'message' => $e->getMessage(),
                'code' => 'below_floor',
                'floor' => $e->floor->rials,
                'offered' => $e->offered->rials,
            ], 422);
        }

        return new JsonResponse(null, 204);
    }
}
