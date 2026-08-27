<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

use Modules\Shared\Domain\Money;

/**
 * قاعدهٔ خالص «آیا این مبلغ رزرو می‌شود؟».
 *
 * جدولی از ورودی ← خروجی دارد و هیچ اشاره‌ای به دیتابیس نمی‌کند؛
 * دقیقاً معیاری که یک ماژول را «هسته» می‌کند.
 */
final class CreditPolicy
{
    public function decideReservation(
        CreditPosition $position,
        Money $amount,
        bool $dealerSuspended = false,
        bool $manuallyBlocked = false,
        bool $overdueBlocks = true,
    ): CreditDecision {
        if ($dealerSuspended) {
            return CreditDecision::blocked(BlockReason::DealerSuspended);
        }

        if ($manuallyBlocked) {
            return CreditDecision::blocked(BlockReason::ManualBlock);
        }

        if ($overdueBlocks && $position->hasOverdue()) {
            return CreditDecision::blocked(BlockReason::OverdueInvoices);
        }

        if (! $position->canAbsorb($amount)) {
            return CreditDecision::blocked(
                BlockReason::LimitExceeded,
                $position->shortfallFor($amount),
            );
        }

        return CreditDecision::approved();
    }
}
