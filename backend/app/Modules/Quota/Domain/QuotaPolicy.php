<?php

declare(strict_types=1);

namespace Modules\Quota\Domain;

/**
 * جدول ورودی ← خروجی سهمیه، بدون هیچ اشاره‌ای به دیتابیس.
 *
 * نکتهٔ ظریف: «بدون تخصیص» با «تخصیص صفر» یکی نیست. کالایی که اصلاً
 * سهمیه‌بندی نشده آزاد است؛ کالایی که سهمیهٔ صفر گرفته، عمداً بسته است.
 */
final class QuotaPolicy
{
    public function decide(?QuotaAllocation $allocation, int $requested): QuotaDecision
    {
        if ($allocation === null) {
            return QuotaDecision::allowed(PHP_INT_MAX);
        }

        $remaining = $allocation->remaining();

        if ($requested <= $remaining) {
            return QuotaDecision::allowed($remaining - $requested);
        }

        $shortfall = $requested - $remaining;

        return match ($allocation->behaviour) {
            ExhaustionBehaviour::Allow => QuotaDecision::allowed(0),
            ExhaustionBehaviour::RequireApproval => QuotaDecision::needsApproval($remaining, $shortfall),
            ExhaustionBehaviour::Block => QuotaDecision::blocked($remaining, $shortfall),
        };
    }
}
