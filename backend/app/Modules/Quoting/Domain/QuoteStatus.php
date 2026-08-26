<?php

declare(strict_types=1);

namespace Modules\Quoting\Domain;

enum QuoteStatus: string
{
    case Requested = 'requested';
    case Priced = 'priced';
    case Countered = 'countered';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    case Expired = 'expired';
    case Converted = 'converted';

    public function label(): string
    {
        return match ($this) {
            self::Requested => 'در انتظار قیمت‌گذاری',
            self::Priced => 'قیمت‌گذاری شده',
            self::Countered => 'پیشنهاد متقابل نماینده',
            self::Accepted => 'پذیرفته شده',
            self::Rejected => 'رد شده',
            self::Expired => 'منقضی',
            self::Converted => 'تبدیل به سفارش',
        };
    }

    /** @return list<self> */
    public function allowedNext(): array
    {
        return match ($this) {
            self::Requested => [self::Priced, self::Rejected, self::Expired],
            self::Priced => [self::Accepted, self::Countered, self::Rejected, self::Expired],
            self::Countered => [self::Priced, self::Rejected, self::Expired],
            self::Accepted => [self::Converted, self::Expired],
            self::Rejected, self::Expired, self::Converted => [],
        };
    }

    public function can(self $to): bool
    {
        return in_array($to, $this->allowedNext(), true);
    }
}
