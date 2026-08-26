<?php

declare(strict_types=1);

namespace Modules\Pricing\Tests\Unit;

use DateTimeImmutable;
use Modules\Pricing\Domain\PriceCalculator;
use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Domain\Rules\CampaignDiscount;
use Modules\Pricing\Domain\Rules\ContractPrice;
use Modules\Pricing\Domain\Rules\PaymentTermDiscount;
use Modules\Pricing\Domain\Rules\TierDiscount;
use Modules\Pricing\Domain\Rules\VolumeDiscount;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\ProductId;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

/**
 * چون دامنه خالص است، سناریوهای قیمت جدولی نوشته می‌شوند و هزارتایشان
 * در چند ثانیه اجرا می‌شود. هیچ دیتابیسی اینجا نیست.
 */
final class PriceCalculatorTest extends TestCase
{
    private const int LIST_PRICE = 1_400_000;

    #[Test]
    #[DataProvider('pricingTable')]
    public function it_prices_a_line(
        int $quantity,
        string $tier,
        PaymentTerm $term,
        int $expected,
        int $expectedTraceLength,
    ): void {
        $quote = $this->calculator()->quote(
            Money::rials(self::LIST_PRICE),
            $this->context(quantity: $quantity, tier: $tier, term: $term),
        );

        $this->assertSame($expected, $quote->final->rials);
        $this->assertCount($expectedTraceLength, $quote->trace);
    }

    /** @return iterable<string, array{int, string, PaymentTerm, int, int}> */
    public static function pricingTable(): iterable
    {
        //                              تعداد، سطح،      مهلت،                    انتظار،    طول رد
        yield 'برنزی، تک، نقدی' => [1, 'bronze', PaymentTerm::Cash, 1_372_000, 1];
        yield 'نقره‌ای، تک، نقدی' => [1, 'silver', PaymentTerm::Cash, 1_303_400, 2];
        yield 'نقره‌ای، ۱۰ تا، نقدی' => [10, 'silver', PaymentTerm::Cash, 1_238_230, 3];
        yield 'طلایی، ۱۰ تا، نقدی' => [10, 'gold', PaymentTerm::Cash, 1_199_128, 3];
        yield 'طلایی، ۱۰ تا، ۳۰روزه' => [10, 'gold', PaymentTerm::Credit30, 1_223_600, 2];
        yield 'طلایی، ۵۰ تا، ۳۰روزه' => [50, 'gold', PaymentTerm::Credit30, 1_162_420, 3];
    }

    #[Test]
    public function an_exclusive_rule_stops_the_chain(): void
    {
        $calculator = new PriceCalculator([
            new ContractPrice('contract', 'قیمت قراردادی', priority: 5, price: Money::rials(999_000), dealerId: 42),
            new TierDiscount('tier-gold', 'تخفیف طلایی', priority: 20, tier: 'gold', percent: 8.0),
            new VolumeDiscount('vol-10', 'پلکان ۱۰ تایی', priority: 30, minQuantity: 10, percent: 5.0),
        ]);

        $quote = $calculator->quote(
            Money::rials(self::LIST_PRICE),
            $this->context(quantity: 50, tier: 'gold', term: PaymentTerm::Cash),
        );

        $this->assertSame(999_000, $quote->final->rials);
        $this->assertCount(1, $quote->trace, 'قاعدهٔ انحصاری باید زنجیره را قطع کند.');
        $this->assertSame('contract', $quote->trace[0]->code);
    }

    #[Test]
    public function priority_comes_from_data_not_from_the_order_of_the_array(): void
    {
        // همان دو قاعده، با ترتیب معکوس در آرایه: نتیجه نباید فرق کند.
        $forward = new PriceCalculator([
            new TierDiscount('a', 'اول', priority: 10, tier: 'gold', percent: 10.0),
            new VolumeDiscount('b', 'دوم', priority: 20, minQuantity: 1, percent: 20.0),
        ]);

        $reversed = new PriceCalculator([
            new VolumeDiscount('b', 'دوم', priority: 20, minQuantity: 1, percent: 20.0),
            new TierDiscount('a', 'اول', priority: 10, tier: 'gold', percent: 10.0),
        ]);

        $ctx = $this->context(quantity: 1, tier: 'gold', term: PaymentTerm::Cash);

        $this->assertSame(
            $forward->quote(Money::rials(self::LIST_PRICE), $ctx)->final->rials,
            $reversed->quote(Money::rials(self::LIST_PRICE), $ctx)->final->rials,
        );
    }

    #[Test]
    public function the_trace_reconstructs_the_whole_calculation(): void
    {
        $quote = $this->calculator()->quote(
            Money::rials(self::LIST_PRICE),
            $this->context(quantity: 10, tier: 'gold', term: PaymentTerm::Cash),
        );

        $running = $quote->list;

        foreach ($quote->trace as $step) {
            $this->assertSame($running->rials, $step->before->rials, 'هر گام باید از خروجی گام قبل شروع شود.');
            $running = $step->after;
        }

        $this->assertSame($quote->final->rials, $running->rials);
        $this->assertSame(
            $quote->list->rials - $quote->final->rials,
            $quote->totalDiscount()->rials,
        );
    }

    #[Test]
    public function a_campaign_outside_its_window_does_not_apply(): void
    {
        $calculator = new PriceCalculator([
            new CampaignDiscount(
                code: 'nowruz',
                label: 'کمپین نوروز',
                priority: 40,
                percent: 15.0,
                startsAt: new DateTimeImmutable('2026-03-01'),
                endsAt: new DateTimeImmutable('2026-03-20'),
            ),
        ]);

        $quote = $calculator->quote(Money::rials(self::LIST_PRICE), $this->context(
            quantity: 1,
            tier: 'silver',
            term: PaymentTerm::Cash,
            at: new DateTimeImmutable('2026-04-01'),
        ));

        $this->assertSame(self::LIST_PRICE, $quote->final->rials);
        $this->assertSame([], $quote->trace);
    }

    private function calculator(): PriceCalculator
    {
        return new PriceCalculator([
            new TierDiscount('tier-silver', 'تخفیف نقره‌ای', priority: 20, tier: 'silver', percent: 5.0),
            new TierDiscount('tier-gold', 'تخفیف طلایی', priority: 20, tier: 'gold', percent: 8.0),
            new VolumeDiscount('vol-10', 'پلکان ۱۰ تایی', priority: 30, minQuantity: 10, percent: 5.0),
            new VolumeDiscount('vol-50', 'پلکان ۵۰ تایی', priority: 31, minQuantity: 50, percent: 5.0),
            PaymentTermDiscount::discount('cash', 'تخفیف نقدی', priority: 50, term: PaymentTerm::Cash, percent: 2.0),
        ]);
    }

    private function context(
        int $quantity,
        string $tier,
        PaymentTerm $term,
        ?DateTimeImmutable $at = null,
    ): PricingContext {
        return new PricingContext(
            dealer: DealerId::from(42),
            dealerTier: $tier,
            product: ProductId::from(7),
            productGroup: 'general',
            quantity: $quantity,
            paymentTerm: $term,
            at: $at ?? new DateTimeImmutable('2026-02-01'),
        );
    }
}
