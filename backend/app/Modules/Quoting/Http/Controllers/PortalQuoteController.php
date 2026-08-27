<?php

declare(strict_types=1);

namespace Modules\Quoting\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Catalog\Contracts\ProductDirectory;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Pricing\Contracts\PriceRequest;
use Modules\Pricing\Contracts\PriceService;
use Modules\Quoting\Application\ConvertQuoteToOrder;
use Modules\Quoting\Application\Ports\Quotes;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Quoting\Infrastructure\Eloquent\QuoteModel;
use Modules\Shared\Domain\ProductId;
use Modules\Shared\Support\DealerContext;

final class PortalQuoteController
{
    public function __construct(
        private readonly Quotes $quotes,
        private readonly DealerContext $context,
        private readonly ProductDirectory $products,
        private readonly PriceService $prices,
        private readonly DealerDirectory $dealers,
    ) {}

    public function index(Request $request): array
    {
        $quotes = QuoteModel::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 20), 100));

        return [
            'data' => $quotes->getCollection()->map(fn (QuoteModel $q) => $this->summary($q))->all(),
            'meta' => ['total' => $quotes->total(), 'current_page' => $quotes->currentPage()],
        ];
    }

    public function show(QuoteModel $quote): array
    {
        return ['data' => $this->detail($quote)];
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lines' => ['required', 'array', 'min:1', 'max:100'],
            'lines.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'lines.*.quantity' => ['required', 'integer', 'min:1'],
            'payment_term' => ['nullable', 'string', 'max:32'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $dealer = $this->context->dealer();
        $tier = $this->dealers->tierFor($dealer);

        $lines = array_map(function (array $line) use ($dealer, $tier, $validated): array {
            $product = $this->products->byId(ProductId::from($line['product_id']));

            $quoted = $this->prices->quote(new PriceRequest(
                dealer: $dealer,
                dealerTier: $tier,
                product: $product->id,
                productGroup: $product->group,
                quantity: $line['quantity'],
                paymentTerm: $validated['payment_term'] ?? 'cash',
            ));

            return [
                'product_id' => $product->id->value,
                'sku' => $product->sku,
                'name' => $product->name,
                'quantity' => $line['quantity'],
                'list_unit_price_rials' => $quoted->finalUnitPrice->rials,
                'cost_unit_rials' => (int) round($quoted->listUnitPrice->rials * 0.7),
            ];
        }, $validated['lines']);

        $quote = $this->quotes->open($dealer, $lines, $validated['payment_term'] ?? null, $request->user()->userId());

        if (! empty($validated['note'])) {
            $this->quotes->addMessage($quote, $request->user()->userId(), 'dealer', $validated['note']);
        }

        return new JsonResponse(['data' => ['quote_id' => $quote->value]], 201);
    }

    public function respond(Request $request, QuoteModel $quote): JsonResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:accept,counter,reject'],
            'message' => ['required_if:decision,counter', 'nullable', 'string', 'max:1000'],
        ]);

        $target = match ($validated['decision']) {
            'accept' => QuoteStatus::Accepted,
            'counter' => QuoteStatus::Countered,
            'reject' => QuoteStatus::Rejected,
        };

        $this->quotes->changeStatus($quote->quoteId(), $target);

        if (! empty($validated['message'])) {
            $this->quotes->addMessage($quote->quoteId(), $request->user()->userId(), 'dealer', $validated['message']);
        }

        return new JsonResponse(null, 204);
    }

    public function convert(Request $request, QuoteModel $quote, ConvertQuoteToOrder $convert): JsonResponse
    {
        return new JsonResponse([
            'data' => ['order_id' => $convert($quote->quoteId(), $request->user()->userId())],
        ], 201);
    }

    /** @return array<string, mixed> */
    private function summary(QuoteModel $quote): array
    {
        return [
            'id' => $quote->id,
            'number' => $quote->number,
            'status' => $quote->status,
            'status_label' => $quote->status()->label(),
            'total' => $quote->total_rials,
            'expires_at' => $quote->expires_at?->toIso8601String(),
        ];
    }

    /** @return array<string, mixed> */
    private function detail(QuoteModel $quote): array
    {
        $quote->load(['lines', 'messages']);

        return $this->summary($quote) + [
            // بهای تمام‌شده و حاشیه عمداً اینجا نیست: این پاسخ به پرتال می‌رود.
            'lines' => $quote->lines->map(fn ($l) => [
                'id' => $l->id,
                'sku' => $l->sku,
                'name' => $l->name,
                'quantity' => $l->quantity,
                'list_unit_price' => $l->list_unit_price_rials,
                'offered_unit_price' => $l->offered_unit_price_rials,
            ])->all(),
            'messages' => $quote->messages->map(fn ($m) => [
                'side' => $m->author_side,
                'body' => $m->body,
                'at' => $m->created_at?->toIso8601String(),
            ])->all(),
        ];
    }
}
