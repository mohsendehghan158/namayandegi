<?php

declare(strict_types=1);

namespace Modules\Shared\Tests\Unit;

use InvalidArgumentException;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class MoneyTest extends TestCase
{
    #[Test]
    #[DataProvider('roundingCases')]
    public function it_rounds_percentages_the_same_way_everywhere(int $rials, float $percent, int $expected): void
    {
        $this->assertSame($expected, Money::rials($rials)->lessPercent($percent)->rials);
    }

    /** @return iterable<string, array{int, float, int}> */
    public static function roundingCases(): iterable
    {
        yield 'بدون تخفیف' => [3_450_000, 0.0, 3_450_000];
        yield 'تخفیف صحیح' => [3_450_000, 10.0, 3_105_000];
        yield 'گِرد به بالا' => [1_000_005, 50.0, 500_003];
        yield 'گِرد به پایین' => [1_000_001, 50.0, 500_001];
        yield 'تخفیف کامل' => [3_450_000, 100.0, 0];
        yield 'اعشاری' => [1_234_567, 7.5, 1_141_974];
    }

    #[Test]
    public function summing_lines_never_disagrees_with_the_basket_total(): void
    {
        // هستهٔ همان اختلاف یک‌ریالی: اگر درصد روی جمع کل اعمال شود،
        // نتیجه با جمع ردیف‌های تخفیف‌خورده یکی درنمی‌آید.
        $lines = [
            Money::rials(1_240_000)->lessPercent(3.5),
            Money::rials(890_000)->lessPercent(3.5),
            Money::rials(2_105_000)->lessPercent(3.5),
        ];

        $sumOfLines = Money::sum(...$lines);

        $this->assertSame(
            $sumOfLines->rials,
            $lines[0]->plus($lines[1])->plus($lines[2])->rials,
        );
    }

    #[Test]
    public function it_rejects_percentages_outside_the_valid_range(): void
    {
        $this->expectException(InvalidArgumentException::class);

        Money::rials(1000)->lessPercent(120.0);
    }

    #[Test]
    public function shortfall_never_leaks_a_negative_amount(): void
    {
        $this->assertSame(0, Money::rials(100)->minus(Money::rials(500))->clampedToZero()->rials);
        $this->assertSame(400, Money::rials(500)->minus(Money::rials(100))->clampedToZero()->rials);
    }

    #[Test]
    public function it_serializes_to_a_plain_integer(): void
    {
        $this->assertSame('1234', json_encode(Money::rials(1234)));
    }
}
