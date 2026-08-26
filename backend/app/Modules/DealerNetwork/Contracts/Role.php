<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Contracts;

enum Role: string
{
    // نقش‌های سمت نمایندگی
    case DealerOwner = 'dealer_owner';
    case DealerBuyer = 'dealer_buyer';
    case DealerViewer = 'dealer_viewer';

    // نقش‌های سمت شرکت
    case SalesRep = 'sales_rep';
    case SalesManager = 'sales_manager';
    case Finance = 'finance';
    case Warehouse = 'warehouse';
    case Admin = 'admin';

    public function isStaff(): bool
    {
        return match ($this) {
            self::DealerOwner, self::DealerBuyer, self::DealerViewer => false,
            default => true,
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::DealerOwner => 'مدیر نمایندگی',
            self::DealerBuyer => 'کاربر خرید',
            self::DealerViewer => 'فقط مشاهده',
            self::SalesRep => 'کارشناس فروش',
            self::SalesManager => 'مدیر فروش',
            self::Finance => 'مالی',
            self::Warehouse => 'انبار',
            self::Admin => 'مدیر سامانه',
        };
    }

    /** @return list<self> */
    public static function dealerRoles(): array
    {
        return [self::DealerOwner, self::DealerBuyer, self::DealerViewer];
    }
}
