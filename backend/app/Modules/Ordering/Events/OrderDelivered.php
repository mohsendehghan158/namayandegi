<?php

declare(strict_types=1);

namespace Modules\Ordering\Events;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;

/**
 * وقتی سفارش تحویل می‌شود، Ordering فقط این را منتشر می‌کند.
 *
 * Invoicing، Rebate و Notification هرکدام جداگانه گوش می‌دهند و از وجود
 * یکدیگر بی‌خبرند — به همین دلیل افزودن «پیامک تحویل» هیچ تغییری در
 * ماژول سفارش نمی‌خواهد.
 */
final readonly class OrderDelivered
{
    public function __construct(
        public OrderId $order,
        public DealerId $dealer,
        public Money $total,
    ) {}
}
