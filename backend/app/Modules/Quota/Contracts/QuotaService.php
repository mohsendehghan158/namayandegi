<?php

declare(strict_types=1);

namespace Modules\Quota\Contracts;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\ProductId;

interface QuotaService
{
    public function check(DealerId $dealer, ProductId $product, int $quantity): QuotaVerdict;

    /** مصرف قطعی، زیر قفل. باید داخل تراکنش ثبت سفارش صدا زده شود. */
    public function consume(DealerId $dealer, ProductId $product, int $quantity, OrderId $order): QuotaVerdict;

    public function release(DealerId $dealer, ProductId $product, int $quantity, OrderId $order): void;

    /** برای نمایش «سهمیهٔ باقی‌مانده» روی کارت کالا در کاتالوگ. */
    public function remainingFor(DealerId $dealer, ProductId $product): ?int;
}
