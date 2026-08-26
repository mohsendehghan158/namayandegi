<?php

declare(strict_types=1);
use App\Providers\AppServiceProvider;
use Modules\Audit\AuditServiceProvider;
use Modules\Catalog\CatalogServiceProvider;
use Modules\Credit\CreditServiceProvider;
use Modules\DealerNetwork\DealerNetworkServiceProvider;
use Modules\Fulfillment\FulfillmentServiceProvider;
use Modules\Invoicing\InvoicingServiceProvider;
use Modules\Notification\NotificationServiceProvider;
use Modules\Ordering\OrderingServiceProvider;
use Modules\Payments\PaymentsServiceProvider;
use Modules\Pricing\PricingServiceProvider;
use Modules\Quota\QuotaServiceProvider;
use Modules\Quoting\QuotingServiceProvider;
use Modules\Rebate\RebateServiceProvider;
use Modules\Shared\SharedServiceProvider;
use Modules\Sync\SyncServiceProvider;
use Modules\Warranty\WarrantyServiceProvider;

return [
    AppServiceProvider::class,

    // ترتیب اهمیتی ندارد؛ هر ماژول فقط پورت‌های خودش را می‌بندد.
    SharedServiceProvider::class,
    DealerNetworkServiceProvider::class,
    CatalogServiceProvider::class,
    PricingServiceProvider::class,
    CreditServiceProvider::class,
    QuotaServiceProvider::class,
    OrderingServiceProvider::class,
    InvoicingServiceProvider::class,
    RebateServiceProvider::class,
    QuotingServiceProvider::class,
    PaymentsServiceProvider::class,
    AuditServiceProvider::class,
    NotificationServiceProvider::class,
    FulfillmentServiceProvider::class,
    WarrantyServiceProvider::class,
    SyncServiceProvider::class,
];
