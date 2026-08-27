<?php

declare(strict_types=1);

namespace Tests\Concerns;

use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\Pricing\Database\Factories\PriceListFactory;
use Modules\Pricing\Database\Factories\PricingRuleFactory;
use Modules\Pricing\Infrastructure\Eloquent\PriceListItemModel;

trait SeedsPricing
{
    protected function seedPrice(Product $product, int $rials): void
    {
        $list = PriceListFactory::new()->create(['code' => 'PL-BASE-'.$product->id]);

        PriceListItemModel::query()->create([
            'price_list_id' => $list->id,
            'product_id' => $product->id,
            'unit_price_rials' => $rials,
        ]);
    }

    protected function seedStandardRules(): void
    {
        PricingRuleFactory::new()->tier('silver', 5.0)->create(['code' => 'tier-silver']);
        PricingRuleFactory::new()->tier('gold', 8.0)->create(['code' => 'tier-gold']);
        PricingRuleFactory::new()->volume(10, 5.0)->create(['code' => 'vol-10']);
        PricingRuleFactory::new()->cashDiscount(2.0)->create(['code' => 'cash']);
    }
}
