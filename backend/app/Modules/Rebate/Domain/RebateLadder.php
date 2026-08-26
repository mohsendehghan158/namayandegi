<?php

declare(strict_types=1);

namespace Modules\Rebate\Domain;

use DomainException;
use Modules\Shared\Domain\Money;

/**
 * پاداش پلکانی، با نرخ عطف‌به‌ماسبق.
 *
 * وقتی نماینده به پلهٔ بعد می‌رسد، نرخ جدید روی *کل* خرید دوره اعمال
 * می‌شود، نه فقط روی مازاد. همین است که «تا پلهٔ بعد چقدر مانده» را برای
 * نماینده جذاب می‌کند — و همین است که اگر مثل پلکان حاشیه‌ای حساب شود،
 * عدد باشگاه پاداش با تسویهٔ پایان دوره یکی درنمی‌آید.
 */
final class RebateLadder
{
    /** @var list<RebateTier> مرتب‌شده از پایین به بالا */
    private array $tiers;

    /** @param list<RebateTier> $tiers */
    public function __construct(array $tiers)
    {
        if ($tiers === []) {
            throw new DomainException('پلکان پاداش بدون پله معنا ندارد.');
        }

        usort($tiers, fn (RebateTier $a, RebateTier $b) => $a->fromVolume->rials <=> $b->fromVolume->rials);

        $this->tiers = $tiers;
    }

    public function tierFor(Money $volume): ?RebateTier
    {
        $reached = null;

        foreach ($this->tiers as $tier) {
            if ($volume->rials >= $tier->fromVolume->rials) {
                $reached = $tier;
            }
        }

        return $reached;
    }

    public function rateFor(Money $volume): float
    {
        return $this->tierFor($volume)?->percent ?? 0.0;
    }

    public function accrualFor(Money $volume): Money
    {
        return $volume->percentOf($this->rateFor($volume));
    }

    public function nextTier(Money $volume): ?RebateTier
    {
        foreach ($this->tiers as $tier) {
            if ($volume->rials < $tier->fromVolume->rials) {
                return $tier;
            }
        }

        return null;
    }

    public function gapToNextTier(Money $volume): ?Money
    {
        $next = $this->nextTier($volume);

        return $next === null ? null : $next->fromVolume->minus($volume);
    }

    /**
     * «رسیدن به پلهٔ بعد چقدر به کل پاداش دوره اضافه می‌کند؟»
     * همان عددی که در باشگاه پاداش کنار نوار پیشرفت نشان داده می‌شود.
     */
    public function upliftAtNextTier(Money $volume): ?Money
    {
        $next = $this->nextTier($volume);

        if ($next === null) {
            return null;
        }

        return $next->fromVolume->percentOf($next->percent)->minus($this->accrualFor($volume));
    }

    /** @return list<RebateTier> */
    public function tiers(): array
    {
        return $this->tiers;
    }
}
