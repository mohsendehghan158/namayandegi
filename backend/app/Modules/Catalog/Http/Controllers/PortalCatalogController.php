<?php

declare(strict_types=1);

namespace Modules\Catalog\Http\Controllers;

use Illuminate\Http\Request;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Pricing\Contracts\PriceRequest;
use Modules\Pricing\Contracts\PriceService;
use Modules\Quota\Contracts\QuotaService;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Support\DealerContext;

/**
 * کاتالوگ نماینده: کالا + قیمت او + سهمیهٔ باقی‌ماندهٔ او.
 *
 * سهمیه روی خود کارت کالا دیده می‌شود، نه بعد از ثبت سفارش.
 */
final class PortalCatalogController
{
    public function __construct(
        private readonly PriceService $prices,
        private readonly QuotaService $quotas,
        private readonly DealerDirectory $dealers,
        private readonly DealerContext $context,
    ) {}

    public function index(Request $request): array
    {
        $dealer = $this->context->dealer();
        $tier = $this->dealers->tierFor($dealer);
        $term = PaymentTerm::from($request->string('payment_term', PaymentTerm::Cash->value)->toString());

        $products = Product::query()
            ->where('active', true)
            ->when($request->string('group')->toString(), fn ($q, $g) => $q->where('group_code', $g))
            ->when($request->string('q')->toString(), fn ($q, $term) => $q->where(
                fn ($inner) => $inner->where('name', 'like', "%{$term}%")->orWhere('sku', 'like', "%{$term}%")
            ))
            ->orderBy('name')
            ->paginate(perPage: min($request->integer('per_page', 24), 60));

        $data = $products->getCollection()->map(function (Product $product) use ($dealer, $tier, $term): array {
            $quoted = $this->prices->quote(new PriceRequest(
                dealer: $dealer,
                dealerTier: $tier,
                product: $product->productId(),
                productGroup: (string) $product->group_code,
                quantity: 1,
                paymentTerm: $term->value,
            ));

            return [
                'id' => $product->id,
                'sku' => $product->sku,
                'name' => $product->name,
                'group' => $product->group_code,
                'unit' => $product->unit,
                'list_unit_price' => $quoted->listUnitPrice->rials,
                'unit_price' => $quoted->finalUnitPrice->rials,
                'quota_remaining' => $this->quotas->remainingFor($dealer, $product->productId()),
            ];
        })->all();

        return [
            'data' => $data,
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ];
    }

    public function show(Request $request, Product $product): array
    {
        $dealer = $this->context->dealer();
        $term = PaymentTerm::from($request->string('payment_term', PaymentTerm::Cash->value)->toString());
        $quantity = max(1, $request->integer('quantity', 1));

        $quoted = $this->prices->quote(new PriceRequest(
            dealer: $dealer,
            dealerTier: $this->dealers->tierFor($dealer),
            product: $product->productId(),
            productGroup: (string) $product->group_code,
            quantity: $quantity,
            paymentTerm: $term->value,
        ));

        return [
            'data' => [
                'id' => $product->id,
                'sku' => $product->sku,
                'name' => $product->name,
                'description' => $product->description,
                'group' => $product->group_code,
                'unit' => $product->unit,
                'quantity' => $quantity,
                'list_unit_price' => $quoted->listUnitPrice->rials,
                'unit_price' => $quoted->finalUnitPrice->rials,
                'line_total' => $quoted->lineTotal->rials,
                'price_trace' => $quoted->trace,
                'quota_remaining' => $this->quotas->remainingFor($dealer, $product->productId()),
            ],
        ];
    }
}
