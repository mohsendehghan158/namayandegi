<?php

declare(strict_types=1);

namespace Modules\Quoting\Tests\Unit;

use Modules\Quoting\Domain\PriceFloor;
use Modules\Quoting\Domain\QuoteLineOffer;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class PriceFloorTest extends TestCase
{
    #[Test]
    #[DataProvider('floorTable')]
    public function the_floor_is_margin_on_price_not_markup_on_cost(
        int $cost,
        float $minMargin,
        int $expectedFloor,
    ): void {
        $this->assertSame($expectedFloor, (new PriceFloor($minMargin))->forCost(Money::rials($cost))->rials);
    }

    /** @return iterable<string, array{int, float, int}> */
    public static function floorTable(): iterable
    {
        // با حاشیهٔ ۲۰٪: کف = بها ÷ ۰٫۸ = ۱٬۲۵۰٬۰۰۰، نه بها × ۱٫۲ = ۱٬۲۰۰٬۰۰۰.
        yield 'حاشیه ۲۰٪' => [1_000_000, 20.0, 1_250_000];
        yield 'حاشیه ۱۲٪' => [1_000_000, 12.0, 1_136_364];
        yield 'بدون حاشیه' => [1_000_000, 0.0, 1_000_000];
        yield 'حاشیه ۵۰٪' => [1_000_000, 50.0, 2_000_000];
    }

    #[Test]
    public function the_floor_rounds_up_so_a_rial_of_rounding_never_dips_below_it(): void
    {
        $floor = new PriceFloor(12.0);

        $this->assertTrue($floor->allows(Money::rials(1_000_000), $floor->forCost(Money::rials(1_000_000))));
        $this->assertFalse($floor->allows(
            Money::rials(1_000_000),
            $floor->forCost(Money::rials(1_000_000))->minus(Money::rials(1)),
        ));
    }

    #[Test]
    public function an_offer_reports_its_margin_and_its_discount_side_by_side(): void
    {
        // همان دو عددی که صفحهٔ کارشناس کنار قیمت پیشنهادی نشان می‌دهد.
        $floor = new PriceFloor(12.0);

        $offer = new QuoteLineOffer(
            product: ProductId::from(1),
            quantity: 5,
            listPrice: Money::rials(1_400_000),
            offeredPrice: Money::rials(1_200_000),
            cost: Money::rials(1_000_000),
        );

        $this->assertSame(16.67, $offer->marginPercent($floor));
        $this->assertSame(14.29, $offer->discountFromList());
        $this->assertFalse($offer->isBelowFloor($floor));
        $this->assertSame(6_000_000, $offer->lineTotal()->rials);
    }

    #[Test]
    public function an_offer_under_the_floor_is_flagged(): void
    {
        $floor = new PriceFloor(20.0);

        $offer = new QuoteLineOffer(
            product: ProductId::from(1),
            quantity: 1,
            listPrice: Money::rials(1_400_000),
            offeredPrice: Money::rials(1_100_000),
            cost: Money::rials(1_000_000),
        );

        $this->assertTrue($offer->isBelowFloor($floor));
    }
}
