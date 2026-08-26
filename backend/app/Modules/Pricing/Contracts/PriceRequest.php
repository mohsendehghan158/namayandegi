<?php

declare(strict_types=1);

namespace Modules\Pricing\Contracts;

use DateTimeImmutable;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\ProductId;

/**
 * قرارداد منتشرشدهٔ ماژول قیمت.
 *
 * ماژول‌های دیگر فقط این پوشه را می‌بینند — نه Domain، نه Infrastructure.
 * به همین دلیل موتور قیمت می‌تواند بدون لمس سفارش و استعلام بازنویسی شود.
 */
final readonly class PriceRequest
{
    /** @param list<string> $campaignCodes */
    public function __construct(
        public DealerId $dealer,
        public string $dealerTier,
        public ProductId $product,
        public string $productGroup,
        public int $quantity,
        public string $paymentTerm,
        public ?DateTimeImmutable $at = null,
        public array $campaignCodes = [],
    ) {}
}
