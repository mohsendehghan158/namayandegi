<?php

declare(strict_types=1);

namespace Modules\Shared\Domain;

enum PaymentTerm: string
{
    case Cash = 'cash';
    case Credit30 = 'credit_30';
    case Credit60 = 'credit_60';
    case Credit90 = 'credit_90';

    public function days(): int
    {
        return match ($this) {
            self::Cash => 0,
            self::Credit30 => 30,
            self::Credit60 => 60,
            self::Credit90 => 90,
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Cash => 'نقدی',
            self::Credit30 => 'اعتباری ۳۰ روزه',
            self::Credit60 => 'اعتباری ۶۰ روزه',
            self::Credit90 => 'اعتباری ۹۰ روزه',
        };
    }
}
