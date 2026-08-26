<?php

declare(strict_types=1);

namespace Modules\Pricing\Http\Controllers;

use Modules\Catalog\Contracts\ProductDirectory;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Pricing\Contracts\PriceRequest;
use Modules\Pricing\Contracts\PriceService;
use Modules\Pricing\Http\Requests\SimulatePriceRequest;
use Modules\Pricing\Http\Resources\QuotedPriceResource;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\ProductId;

/**
 * شبیه‌ساز کارشناس.
 *
 * دقیقاً همان PriceService را صدا می‌زند که کاتالوگ و سبد می‌زنند.
 * مسیر محاسباتی دوم برای این صفحه ساخته نمی‌شود — روزی که آن دو از هم
 * فاصله بگیرند، کارشناس با اطمینان عدد غلط به نماینده می‌گوید.
 */
final class PriceSimulatorController
{
    public function __construct(
        private readonly PriceService $prices,
        private readonly DealerDirectory $dealers,
        private readonly ProductDirectory $products,
    ) {}

    public function __invoke(SimulatePriceRequest $request): QuotedPriceResource
    {
        $dealer = DealerId::from($request->integer('dealer_id'));
        $product = $this->products->byId(ProductId::from($request->integer('product_id')));

        $quoted = $this->prices->quote(new PriceRequest(
            dealer: $dealer,
            dealerTier: $this->dealers->tierFor($dealer),
            product: $product->id,
            productGroup: $product->group,
            quantity: $request->integer('quantity'),
            paymentTerm: $request->string('payment_term')->toString(),
            campaignCodes: $request->input('campaign_codes', []),
        ));

        return new QuotedPriceResource($quoted);
    }
}
