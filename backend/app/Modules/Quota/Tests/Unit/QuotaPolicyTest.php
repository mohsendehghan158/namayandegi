<?php

declare(strict_types=1);

namespace Modules\Quota\Tests\Unit;

use Modules\Quota\Domain\ExhaustionBehaviour;
use Modules\Quota\Domain\QuotaAllocation;
use Modules\Quota\Domain\QuotaPeriod;
use Modules\Quota\Domain\QuotaPolicy;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class QuotaPolicyTest extends TestCase
{
    #[Test]
    #[DataProvider('quotaTable')]
    public function it_decides_a_consumption(
        ?int $allocated,
        int $consumed,
        ExhaustionBehaviour $behaviour,
        int $requested,
        bool $expectedAllowed,
        bool $expectedApproval,
    ): void {
        $allocation = $allocated === null
            ? null
            : new QuotaAllocation($allocated, $consumed, $behaviour);

        $decision = (new QuotaPolicy)->decide($allocation, $requested);

        $this->assertSame($expectedAllowed, $decision->allowed);
        $this->assertSame($expectedApproval, $decision->requiresApproval);
    }

    /** @return iterable<string, array{?int,int,ExhaustionBehaviour,int,bool,bool}> */
    public static function quotaTable(): iterable
    {
        $block = ExhaustionBehaviour::Block;
        $approve = ExhaustionBehaviour::RequireApproval;
        $allow = ExhaustionBehaviour::Allow;

        yield 'بدون سهمیه‌بندی' => [null, 0, $block, 999, true, false];
        yield 'داخل سهمیه' => [100, 40, $block, 60, true, false];
        yield 'دقیقاً تا سقف' => [100, 100, $block, 0, true, false];
        yield 'یک عدد بیشتر، مسدود' => [100, 100, $block, 1, false, false];
        yield 'یک عدد بیشتر، تأیید' => [100, 100, $approve, 1, true, true];
        yield 'یک عدد بیشتر، آزاد' => [100, 100, $allow, 1, true, false];

        // «سهمیهٔ صفر» با «بدون سهمیه» یکی نیست: اولی عمداً بسته است.
        yield 'سهمیهٔ صفر' => [0, 0, $block, 1, false, false];
    }

    #[Test]
    public function period_keys_sort_chronologically(): void
    {
        $keys = [
            QuotaPeriod::Monthly->keyFor(new \DateTimeImmutable('2026-09-15')),
            QuotaPeriod::Monthly->keyFor(new \DateTimeImmutable('2026-02-15')),
            QuotaPeriod::Monthly->keyFor(new \DateTimeImmutable('2025-12-15')),
        ];

        $sorted = $keys;
        sort($sorted);

        $this->assertSame(['2025-12', '2026-02', '2026-09'], $sorted);
    }

    #[Test]
    public function quarterly_keys_map_months_to_the_right_quarter(): void
    {
        $q = fn (string $date) => QuotaPeriod::Quarterly->keyFor(new \DateTimeImmutable($date));

        $this->assertSame('2026-Q1', $q('2026-01-01'));
        $this->assertSame('2026-Q1', $q('2026-03-31'));
        $this->assertSame('2026-Q2', $q('2026-04-01'));
        $this->assertSame('2026-Q4', $q('2026-12-31'));
    }
}
