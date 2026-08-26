<?php

declare(strict_types=1);

namespace Modules\Credit\Domain;

enum BlockReason: string
{
    case LimitExceeded = 'limit_exceeded';
    case DealerSuspended = 'dealer_suspended';
    case OverdueInvoices = 'overdue_invoices';
    case ManualBlock = 'manual_block';

    public function label(): string
    {
        return match ($this) {
            self::LimitExceeded => 'عبور از سقف اعتبار',
            self::DealerSuspended => 'نمایندگی غیرفعال است',
            self::OverdueInvoices => 'فاکتور سررسید گذشته',
            self::ManualBlock => 'بلاک دستی',
        };
    }
}
