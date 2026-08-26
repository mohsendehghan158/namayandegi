<?php

declare(strict_types=1);

namespace Modules\Pricing\Application;

use Modules\Pricing\Application\Ports\PriceListRepository;
use Modules\Pricing\Application\Ports\RuleRepository;
use Modules\Pricing\Contracts\PriceRequest;
use Modules\Pricing\Contracts\PriceService;
use Modules\Pricing\Contracts\PriceUnavailable;
use Modules\Pricing\Contracts\QuotedPrice;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Pricing\Domain\PriceCalculator;
use Modules\Pricing\Domain\PricingContext;
use Modules\Shared\Domain\Clock;

/**
 * تنها مسیر محاسبهٔ قیمت در کل سامانه.
 *
 * کاتالوگ، سبد، شبیه‌ساز کارشناس و استعلام همگی از اینجا رد می‌شوند.
 * تست PriceParityTest همین را نگه می‌دارد.
 */
final class QuotePrice implements PriceService
{
    public function __construct(
        private readonly PriceListRepository $priceLists,
        private readonly RuleRepository $rules,
        private readonly Clock $clock,
    ) {}

    public function quote(PriceRequest $request): QuotedPrice
    {
        $ctx = $this->context($request);

        $list = $this->priceLists->listPriceFor($ctx) ?? throw new PriceUnavailable($request->product);

        $quote = (new PriceCalculator($this->rules->activeRules($ctx)))->quote($list, $ctx);

        return new QuotedPrice(
            product: $request->product,
            quantity: $request->quantity,
            listUnitPrice: $quote->list,
            finalUnitPrice: $quote->final,
            lineTotal: $quote->forQuantity($request->quantity),
            trace: array_map(fn ($applied) => $applied->jsonSerialize(), $quote->trace),
        );
    }

    public function quoteMany(array $requests): array
    {
        return array_map(fn (PriceRequest $request) => $this->quote($request), $requests);
    }

    private function context(PriceRequest $request): PricingContext
    {
        return new PricingContext(
            dealer: $request->dealer,
            dealerTier: $request->dealerTier,
            product: $request->product,
            productGroup: $request->productGroup,
            quantity: $request->quantity,
            paymentTerm: PaymentTerm::from($request->paymentTerm),
            at: $request->at ?? $this->clock->now(),
            campaignCodes: $request->campaignCodes,
        );
    }
}
