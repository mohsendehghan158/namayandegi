<?php

declare(strict_types=1);

namespace Modules\Notification\Contracts;

enum Channel: string
{
    case InApp = 'in_app';
    case Sms = 'sms';
    case Email = 'email';

    public function label(): string
    {
        return match ($this) {
            self::InApp => 'اعلان درون‌سامانه',
            self::Sms => 'پیامک',
            self::Email => 'ایمیل',
        };
    }
}
