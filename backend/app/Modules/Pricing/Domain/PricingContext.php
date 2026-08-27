<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain;

use DateTimeImmutable;
use InvalidArgumentException;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\ProductId;

/**
 * همهٔ چیزی که یک قاعده برای تصمیم‌گیری لازم دارد — و نه بیشتر.
 *
 * هر چیزی که اینجا نباشد، قاعده نمی‌تواند به آن نگاه کند؛ به همین دلیل
 * است که قواعد بدون دیتابیس تست می‌شوند.
 */
final readonly class PricingContext
{
    /** @param list<string> $campaignCodes */
    public function __construct(
        public DealerId $dealer,
        public string $dealerTier,
        public ProductId $product,
        public string $productGroup,
        public int $quantity,
        public PaymentTerm $paymentTerm,
        public DateTimeImmutable $at,
        public array $campaignCodes = [],
    ) {
        if ($quantity < 1) {
            throw new InvalidArgumentException('تعداد باید دست‌کم ۱ باشد.');
        }
    }

    public function withQuantity(int $quantity): self
    {
        return new self(
            $this->dealer,
            $this->dealerTier,
            $this->product,
            $this->productGroup,
            $quantity,
            $this->paymentTerm,
            $this->at,
            $this->campaignCodes,
        );
    }

    public function hasCampaign(string $code): bool
    {
        return in_array($code, $this->campaignCodes, true);
    }
}
