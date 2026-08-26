<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

use Modules\Shared\Domain\Money;

/**
 * «اعتبار آزاد» یک عدد مشتق است، نه یک ستون مستقل:
 * سقف منهای فاکتور باز منهای سفارش تأییدشدهٔ تحویل‌نشده.
 *
 * نگه‌داشتنش به‌صورت محاسبه‌شده در دامنه یعنی هیچ‌وقت ستون مادی‌شده
 * نمی‌تواند بی‌سروصدا با واقعیت فاصله بگیرد — تست می‌تواند هر دو را بسنجد.
 */
final readonly class CreditPosition
{
    public function __construct(
        public Money $limit,
        public Money $reserved,
        public Money $invoiced,
        public Money $overdue,
    ) {}

    public static function empty(): self
    {
        return new self(Money::zero(), Money::zero(), Money::zero(), Money::zero());
    }

    public function used(): Money
    {
        return $this->reserved->plus($this->invoiced);
    }

    public function free(): Money
    {
        return $this->limit->minus($this->used());
    }

    public function hasOverdue(): bool
    {
        return $this->overdue->rials > 0;
    }

    public function canAbsorb(Money $amount): bool
    {
        return ! $amount->exceeds($this->free());
    }

    public function shortfallFor(Money $amount): Money
    {
        return $amount->minus($this->free())->clampedToZero();
    }

    /**
     * اثر یک ردیف دفتر بر مانده.
     *
     * قرارداد علامت: منفی یعنی «اعتبار آزاد را مصرف می‌کند». همین یک قرارداد
     * باعث می‌شود رزرو و آزادسازی، و صدور فاکتور و دریافت وجه، هرکدام یک
     * شاخه باشند نه چهار شاخه.
     */
    public function apply(LedgerKind $kind, Money $delta): self
    {
        return match ($kind) {
            LedgerKind::Reservation,
            LedgerKind::ReservationRelease => new self(
                $this->limit,
                $this->reserved->minus($delta),
                $this->invoiced,
                $this->overdue,
            ),
            LedgerKind::InvoicePosted,
            LedgerKind::PaymentReceived,
            LedgerKind::Adjustment => new self(
                $this->limit,
                $this->reserved,
                $this->invoiced->minus($delta),
                $this->overdue,
            ),
            LedgerKind::LimitChange => new self(
                $this->limit->plus($delta),
                $this->reserved,
                $this->invoiced,
                $this->overdue,
            ),
        };
    }

    public function withOverdue(Money $overdue): self
    {
        return new self($this->limit, $this->reserved, $this->invoiced, $overdue);
    }

    public function utilizationPercent(): float
    {
        if ($this->limit->isZero()) {
            return 0.0;
        }

        return round($this->used()->rials / $this->limit->rials * 100, 2);
    }
}
