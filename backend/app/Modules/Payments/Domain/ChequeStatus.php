<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

enum ChequeStatus: string
{
    case Registered = 'registered';
    case Inquired = 'inquired';
    case Deposited = 'deposited';
    case Cleared = 'cleared';
    case Bounced = 'bounced';
    case Returned = 'returned';

    public function label(): string
    {
        return match ($this) {
            self::Registered => 'ثبت شده',
            self::Inquired => 'استعلام شده',
            self::Deposited => 'به بانک سپرده شد',
            self::Cleared => 'وصول شد',
            self::Bounced => 'برگشت خورد',
            self::Returned => 'عودت به نماینده',
        };
    }

    /** فقط چک وصول‌شده اعتبار آزاد می‌کند. */
    public function settlesDebt(): bool
    {
        return $this === self::Cleared;
    }
}
