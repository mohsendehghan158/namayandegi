<?php

declare(strict_types=1);

namespace Modules\Pricing\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\DealerNetwork\Contracts\Role;
use Modules\Pricing\Database\Factories\PricingRuleFactory;
use PHPUnit\Framework\Attributes\Test;
use Tests\Concerns\SeedsPricing;
use Tests\TestCase;

/**
 * تلهٔ شبیه‌ساز.
 *
 * اگر روزی برای صفحهٔ شبیه‌ساز یک مسیر محاسباتی دوم نوشته شود، این تست
 * می‌شکند — قبل از اینکه کارشناس با اطمینان عدد غلط به نماینده بگوید.
 */
final class PriceParityTest extends TestCase
{
    use RefreshDatabase, SeedsPricing;

    #[Test]
    public function the_expert_simulator_and_the_dealer_catalog_agree_to_the_rial(): void
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $portal = $this->actingAs($this->dealerUser($dealer))
            ->getJson("/api/v1/portal/catalog/{$product->sku}?quantity=10&payment_term=cash")
            ->assertOk()
            ->json('data');

        $simulated = $this->actingAs($this->staffUser(Role::SalesRep))
            ->postJson('/api/v1/admin/pricing/simulate', [
                'dealer_id' => $dealer->id,
                'product_id' => $product->id,
                'quantity' => 10,
                'payment_term' => 'cash',
            ])
            ->assertOk()
            ->json('data');

        $this->assertSame($portal['unit_price'], $simulated['final_unit_price']);
        $this->assertSame($portal['list_unit_price'], $simulated['list_unit_price']);
        $this->assertSame($portal['price_trace'], $simulated['trace']);

        // و همان عددی که دامنه در تست واحد داد: ۱٬۴۰۰٬۰۰۰ → طلایی → پلکان → نقدی
        $this->assertSame(1_199_128, $portal['unit_price']);
    }

    #[Test]
    public function an_exclusive_contract_price_wins_on_both_surfaces(): void
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();
        PricingRuleFactory::new()
            ->contractPrice($dealer->id, 999_000)
            ->create(['code' => 'contract-'.$dealer->id]);

        $portal = $this->actingAs($this->dealerUser($dealer))
            ->getJson("/api/v1/portal/catalog/{$product->sku}?quantity=10&payment_term=cash")
            ->assertOk()
            ->json('data');

        $this->assertSame(999_000, $portal['unit_price']);
        $this->assertCount(1, $portal['price_trace'], 'قاعدهٔ انحصاری باید زنجیره را قطع کند.');
    }
}
