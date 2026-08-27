<?php

declare(strict_types=1);

namespace Modules\Ordering\Domain;

enum OrderStatus: string
{
    case Draft = 'draft';
    case CreditReview = 'credit_review';
    case DiscountReview = 'discount_review';
    case FinanceReview = 'finance_review';
    case Collecting = 'collecting';
    case Shipping = 'shipping';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'پیش‌نویس',
            self::CreditReview => 'بررسی اعتبار',
            self::DiscountReview => 'تأیید تخفیف',
            self::FinanceReview => 'در انتظار تأیید مالی',
            self::Collecting => 'در حال جمع‌آوری',
            self::Shipping => 'در حال ارسال',
            self::Delivered => 'تحویل شده',
            self::Cancelled => 'لغو شده',
        };
    }

    public function isTerminal(): bool
    {
        return $this === self::Delivered || $this === self::Cancelled;
    }

    /** وضعیت‌هایی که هنوز اعتبار رزرو نگه داشته‌اند. */
    public function holdsReservation(): bool
    {
        return match ($this) {
            self::CreditReview, self::DiscountReview, self::FinanceReview,
            self::Collecting, self::Shipping => true,
            default => false,
        };
    }
}
