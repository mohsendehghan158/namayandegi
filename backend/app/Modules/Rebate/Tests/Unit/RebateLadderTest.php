<?php

declare(strict_types=1);

namespace Modules\Rebate\Tests\Unit;

use DomainException;
use Modules\Rebate\Domain\RebateLadder;
use Modules\Rebate\Domain\RebateTier;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class RebateLadderTest extends TestCase
{
    #[Test]
    #[DataProvider('ladderTable')]
    public function it_accrues_the_reached_rate_over_the_whole_period(
        int $volume,
        float $expectedRate,
        int $expectedAccrual,
        ?int $expectedGap,
    ): void {
        $ladder = $this->ladder();
        $money = Money::rials($volume);

        $this->assertSame($expectedRate, $ladder->rateFor($money));
        $this->assertSame($expectedAccrual, $ladder->accrualFor($money)->rials);
        $this->assertSame($expectedGap, $ladder->gapToNextTier($money)?->rials);
    }

    /** @return iterable<string, array{int, float, int, ?int}> */
    public static function ladderTable(): iterable
    {
        //                        حجم دوره،      نرخ،  پاداش،        فاصله تا پلهٔ بعد
        yield 'زیر پلهٔ اول' => [400_000_000, 0.0, 0, 100_000_000];
        yield 'دقیقاً پلهٔ اول' => [500_000_000, 1.0, 5_000_000, 500_000_000];
        yield 'بین اول و دوم' => [700_000_000, 1.0, 7_000_000, 300_000_000];
        yield 'پلهٔ دوم' => [1_000_000_000, 2.0, 20_000_000, 1_000_000_000];
        yield 'پلهٔ سوم' => [2_500_000_000, 3.5, 87_500_000, null];
        yield 'حجم صفر' => [0, 0.0, 0, 500_000_000];
    }

    #[Test]
    public function crossing_a_tier_repays_the_new_rate_on_everything(): void
    {
        $ladder = $this->ladder();

        // یک ریال مانده به پله: نرخ ۱٪ روی ۹۹۹٬۹۹۹٬۹۹۹
        $just_below = $ladder->accrualFor(Money::rials(999_999_999));
        // با یک ریال بیشتر: نرخ ۲٪ روی کل مبلغ
        $just_above = $ladder->accrualFor(Money::rials(1_000_000_000));

        $this->assertSame(10_000_000, $just_below->rials);
        $this->assertSame(20_000_000, $just_above->rials);

        // پرش پاداش تقریباً برابر کل پاداش پلهٔ قبلی است — عددی که نماینده
        // باید ببیند تا بداند رسیدن به پله چقدر می‌ارزد.
        $this->assertSame(
            10_000_000,
            $ladder->upliftAtNextTier(Money::rials(999_999_999))->rials,
        );
    }

    #[Test]
    public function the_top_tier_has_no_next_step(): void
    {
        $ladder = $this->ladder();

        $this->assertNull($ladder->nextTier(Money::rials(9_000_000_000)));
        $this->assertNull($ladder->gapToNextTier(Money::rials(9_000_000_000)));
        $this->assertNull($ladder->upliftAtNextTier(Money::rials(9_000_000_000)));
    }

    #[Test]
    public function tiers_are_sorted_regardless_of_the_order_they_arrive_in(): void
    {
        $shuffled = new RebateLadder([
            new RebateTier('طلایی', Money::rials(2_000_000_000), 3.5),
            new RebateTier('برنزی', Money::rials(500_000_000), 1.0),
            new RebateTier('نقره‌ای', Money::rials(1_000_000_000), 2.0),
        ]);

        $this->assertSame('برنزی', $shuffled->tiers()[0]->label);
        $this->assertSame(2.0, $shuffled->rateFor(Money::rials(1_200_000_000)));
    }

    #[Test]
    public function an_empty_ladder_is_rejected(): void
    {
        $this->expectException(DomainException::class);

        new RebateLadder([]);
    }

    private function ladder(): RebateLadder
    {
        return new RebateLadder([
            new RebateTier('برنزی', Money::rials(500_000_000), 1.0),
            new RebateTier('نقره‌ای', Money::rials(1_000_000_000), 2.0),
            new RebateTier('طلایی', Money::rials(2_000_000_000), 3.5),
        ]);
    }
}
