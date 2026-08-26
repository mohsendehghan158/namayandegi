<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Tests\Unit;

use DateTimeImmutable;
use Modules\Fulfillment\Domain\StockPosition;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class StockPositionTest extends TestCase
{
    #[Test]
    public function an_expired_reservation_stops_holding_stock(): void
    {
        $now = new DateTimeImmutable('2026-02-10 12:00');

        $position = new StockPosition(onHand: 100, reservations: [
            ['quantity' => 30, 'expiresAt' => new DateTimeImmutable('2026-02-10 11:00')], // منقضی
            ['quantity' => 20, 'expiresAt' => new DateTimeImmutable('2026-02-10 13:00')], // زنده
            ['quantity' => 10, 'expiresAt' => null],                                       // بی‌انقضا
        ]);

        $this->assertSame(30, $position->reservedAt($now));
        $this->assertSame(70, $position->availableAt($now));
    }

    #[Test]
    public function availability_never_reports_a_negative_number(): void
    {
        $now = new DateTimeImmutable('2026-02-10 12:00');

        $position = new StockPosition(onHand: 10, reservations: [
            ['quantity' => 25, 'expiresAt' => null],
        ]);

        $this->assertSame(0, $position->availableAt($now));
        $this->assertFalse($position->canReserve(1, $now));
    }

    #[Test]
    public function a_reservation_exactly_at_the_available_quantity_is_allowed(): void
    {
        $now = new DateTimeImmutable('2026-02-10 12:00');
        $position = new StockPosition(onHand: 10, reservations: []);

        $this->assertTrue($position->canReserve(10, $now));
        $this->assertFalse($position->canReserve(11, $now));
        $this->assertFalse($position->canReserve(0, $now));
    }
}
