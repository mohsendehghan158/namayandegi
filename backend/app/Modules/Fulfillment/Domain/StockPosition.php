<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Domain;

use DateTimeImmutable;
use InvalidArgumentException;

/**
 * موجودی در دسترس = موجود − رزروِ هنوز منقضی‌نشده.
 *
 * تنها بخش این ماژول که واقعاً منطق دارد: رزرو منقضی‌شونده. بقیهٔ
 * Fulfillment «ذخیره کن و نشان بده» است و لایهٔ دامنه نمی‌خواهد.
 */
final readonly class StockPosition
{
    /** @param list<array{quantity:int, expiresAt:?DateTimeImmutable}> $reservations */
    public function __construct(
        public int $onHand,
        public array $reservations,
    ) {
        if ($onHand < 0) {
            throw new InvalidArgumentException('موجودی نمی‌تواند منفی باشد.');
        }
    }

    public function reservedAt(DateTimeImmutable $moment): int
    {
        $reserved = 0;

        foreach ($this->reservations as $reservation) {
            if ($reservation['expiresAt'] === null || $reservation['expiresAt'] > $moment) {
                $reserved += $reservation['quantity'];
            }
        }

        return $reserved;
    }

    public function availableAt(DateTimeImmutable $moment): int
    {
        return max(0, $this->onHand - $this->reservedAt($moment));
    }

    public function canReserve(int $quantity, DateTimeImmutable $moment): bool
    {
        return $quantity > 0 && $quantity <= $this->availableAt($moment);
    }
}
