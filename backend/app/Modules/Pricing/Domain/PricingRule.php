<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain;

use Modules\Shared\Domain\Money;

/**
 * یک قاعدهٔ قیمت. ترتیب و انحصار «داده» است نه «کد»: هر دو از
 * priority() و isExclusive() می‌آیند که مقدارشان از دیتابیس خوانده می‌شود.
 */
interface PricingRule
{
    /** شناسهٔ ماشینی، برای ردِ محاسبه و ممیزی. */
    public function code(): string;

    /** متن قابل نمایش به نماینده: «چرا این قیمت؟». */
    public function label(): string;

    /** کوچک‌تر، زودتر. */
    public function priority(): int;

    public function matches(PricingContext $ctx): bool;

    public function apply(Money $running, PricingContext $ctx): Money;

    /** قاعدهٔ انحصاری زنجیره را قطع می‌کند. */
    public function isExclusive(): bool;
}
