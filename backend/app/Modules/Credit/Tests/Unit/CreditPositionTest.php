<?php

declare(strict_types=1);

namespace Modules\Credit\Tests\Unit;

use Modules\Credit\Domain\CreditPosition;
use Modules\Credit\Domain\LedgerKind;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class CreditPositionTest extends TestCase
{
    #[Test]
    public function free_credit_is_derived_never_stored(): void
    {
        $position = new CreditPosition(
            limit: Money::rials(250_000_000),
            reserved: Money::rials(25_000_000),
            invoiced: Money::rials(183_000_000),
            overdue: Money::rials(12_000_000),
        );

        $this->assertSame(208_000_000, $position->used()->rials);
        $this->assertSame(42_000_000, $position->free()->rials);
        $this->assertSame(83.2, $position->utilizationPercent());
    }

    #[Test]
    public function replaying_the_ledger_reproduces_the_balance(): void
    {
        // همان چیزی که وقتی نماینده سر عدد بحث می‌کند لازم می‌شود:
        // مانده باید دقیقاً از پخش دوبارهٔ ردیف‌های دفتر دربیاید.
        $entries = [
            [LedgerKind::LimitChange, 250_000_000],
            [LedgerKind::Reservation, -40_000_000],
            [LedgerKind::Reservation, -15_000_000],
            [LedgerKind::ReservationRelease, 40_000_000],
            [LedgerKind::InvoicePosted, -40_000_000],
            [LedgerKind::PaymentReceived, 25_000_000],
        ];

        $position = CreditPosition::empty();

        foreach ($entries as [$kind, $delta]) {
            $position = $position->apply($kind, Money::rials($delta));
        }

        $this->assertSame(250_000_000, $position->limit->rials);
        $this->assertSame(15_000_000, $position->reserved->rials);
        $this->assertSame(15_000_000, $position->invoiced->rials);
        $this->assertSame(220_000_000, $position->free()->rials);
    }
}
