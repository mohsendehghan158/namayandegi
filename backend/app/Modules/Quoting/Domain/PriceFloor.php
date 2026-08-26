<?php

declare(strict_types=1);

namespace Modules\Quoting\Domain;

use InvalidArgumentException;
use Modules\Shared\Domain\Money;

/**
 * کف قیمت مجاز: بهای تمام‌شده به‌علاوهٔ حداقل حاشیهٔ سود.
 *
 * محاسبه‌اش عمداً بر مبنای *قیمت فروش* است نه بهای تمام‌شده: وقتی مدیر
 * فروش می‌گوید «زیر ۱۲ درصد حاشیه نفروش»، منظورش حاشیه روی فروش است.
 * اگر این را با markup روی بها اشتباه بگیرید، کف واقعی پایین‌تر از چیزی
 * می‌شود که تصویب شده — و کسی متوجه نمی‌شود.
 */
final readonly class PriceFloor
{
    public function __construct(public float $minMarginPercent)
    {
        if ($minMarginPercent < 0.0 || $minMarginPercent >= 100.0) {
            throw new InvalidArgumentException('حداقل حاشیه باید بین ۰ و ۱۰۰ باشد.');
        }
    }

    public function forCost(Money $cost): Money
    {
        return Money::rials((int) ceil($cost->rials / (1 - $this->minMarginPercent / 100)));
    }

    public function marginPercent(Money $cost, Money $price): float
    {
        if ($price->isZero()) {
            return 0.0;
        }

        return round($price->minus($cost)->rials / $price->rials * 100, 2);
    }

    public function allows(Money $cost, Money $price): bool
    {
        return ! $this->forCost($cost)->exceeds($price);
    }
}
