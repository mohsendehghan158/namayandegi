<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

/**
 * دفتر اعتبار فقط افزودنی است؛ هر ردیف یکی از این‌هاست و هیچ‌وقت
 * ویرایش یا حذف نمی‌شود. اصلاح یعنی یک ردیف Adjustment جدید.
 */
enum LedgerKind: string
{
    case Reservation = 'reservation';
    case ReservationRelease = 'reservation_release';
    case InvoicePosted = 'invoice_posted';
    case PaymentReceived = 'payment_received';
    case Adjustment = 'adjustment';
    case LimitChange = 'limit_change';

    public function label(): string
    {
        return match ($this) {
            self::Reservation => 'رزرو بابت سفارش',
            self::ReservationRelease => 'آزادسازی رزرو',
            self::InvoicePosted => 'صدور فاکتور',
            self::PaymentReceived => 'دریافت وجه',
            self::Adjustment => 'اصلاح دستی',
            self::LimitChange => 'تغییر سقف',
        };
    }

    /** ردیف‌هایی که دلیل و کاربر برایشان اجباری است. */
    public function requiresReason(): bool
    {
        return match ($this) {
            self::Adjustment, self::LimitChange => true,
            default => false,
        };
    }
}
