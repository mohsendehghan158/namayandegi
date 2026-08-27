<?php

declare(strict_types=1);

namespace Modules\Credit\Tests\Unit;

use Modules\Credit\Domain\BlockReason;
use Modules\Credit\Domain\CreditPolicy;
use Modules\Credit\Domain\CreditPosition;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class CreditPolicyTest extends TestCase
{
    #[Test]
    #[DataProvider('decisionTable')]
    public function it_decides_a_reservation(
        int $limit,
        int $reserved,
        int $invoiced,
        int $overdue,
        int $amount,
        bool $suspended,
        bool $manualBlock,
        bool $expectedApproved,
        ?BlockReason $expectedReason,
    ): void {
        $decision = (new CreditPolicy)->decideReservation(
            position: new CreditPosition(
                Money::rials($limit),
                Money::rials($reserved),
                Money::rials($invoiced),
                Money::rials($overdue),
            ),
            amount: Money::rials($amount),
            dealerSuspended: $suspended,
            manuallyBlocked: $manualBlock,
        );

        $this->assertSame($expectedApproved, $decision->approved);
        $this->assertSame($expectedReason, $decision->reason);
    }

    /** @return iterable<string, array{int,int,int,int,int,bool,bool,bool,?BlockReason}> */
    public static function decisionTable(): iterable
    {
        //                  سقف،        رزرو،       فاکتور،     معوق، مبلغ،        معلق، بلاک، تأیید، دلیل
        yield 'حساب خالی' => [250_000_000, 0, 0, 0, 40_000_000, false, false, true, null];
        yield 'دقیقاً تا سقف' => [250_000_000, 100_000_000, 100_000_000, 0, 50_000_000, false, false, true, null];
        yield 'یک ریال بیشتر' => [250_000_000, 100_000_000, 100_000_000, 0, 50_000_001, false, false, false, BlockReason::LimitExceeded];
        yield 'معوق دارد' => [250_000_000, 0, 0, 12_000_000, 1_000_000, false, false, false, BlockReason::OverdueInvoices];
        yield 'نمایندگی معلق' => [250_000_000, 0, 0, 0, 1_000_000, true, false, false, BlockReason::DealerSuspended];
        yield 'بلاک دستی' => [250_000_000, 0, 0, 0, 1_000_000, false, true, false, BlockReason::ManualBlock];
        yield 'تعلیق بر معوق مقدم است' => [250_000_000, 0, 0, 12_000_000, 1_000_000, true, false, false, BlockReason::DealerSuspended];
        yield 'سقف صفر' => [0, 0, 0, 0, 1, false, false, false, BlockReason::LimitExceeded];
    }

    #[Test]
    public function a_blocked_decision_reports_the_exact_shortfall(): void
    {
        $decision = (new CreditPolicy)->decideReservation(
            position: new CreditPosition(
                Money::rials(250_000_000),
                Money::rials(200_000_000),
                Money::rials(8_000_000),
                Money::zero(),
            ),
            amount: Money::rials(50_000_000),
        );

        $this->assertTrue($decision->isBlocked());
        // آزاد = ۲۵۰ − ۲۰۰ − ۸ = ۴۲ میلیون؛ کسری = ۸ میلیون
        $this->assertSame(8_000_000, $decision->shortfall->rials);
    }
}
