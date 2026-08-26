<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure\Eloquent;

use Modules\Pricing\Application\Ports\PriceListRepository;
use Modules\Pricing\Domain\PricingContext;
use Modules\Shared\Domain\Money;

/**
 * مشخص‌ترین لیست قیمت فعال برنده است: لیست مخصوص سطح نمایندگی بر لیست
 * پیش‌فرض مقدم می‌شود.
 */
final class DbPriceListRepository implements PriceListRepository
{
    public function listPriceFor(PricingContext $ctx): ?Money
    {
        $row = PriceListItemModel::query()
            ->join('price_lists', 'price_lists.id', '=', 'price_list_items.price_list_id')
            ->where('price_list_items.product_id', $ctx->product->value)
            ->where('price_lists.active', true)
            ->where(function ($q) use ($ctx): void {
                $q->whereNull('price_lists.effective_from')
                    ->orWhere('price_lists.effective_from', '<=', $ctx->at);
            })
            ->where(function ($q) use ($ctx): void {
                $q->whereNull('price_lists.effective_to')
                    ->orWhere('price_lists.effective_to', '>=', $ctx->at);
            })
            ->where(function ($q) use ($ctx): void {
                $q->whereNull('price_lists.dealer_tier')
                    ->orWhere('price_lists.dealer_tier', $ctx->dealerTier);
            })
            ->orderByRaw('price_lists.dealer_tier is null')
            ->orderByDesc('price_lists.effective_from')
            ->select('price_list_items.unit_price_rials')
            ->first();

        return $row === null ? null : Money::rials((int) $row->unit_price_rials);
    }
}
