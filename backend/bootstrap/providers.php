<?php

declare(strict_types=1);

return [
    App\Providers\AppServiceProvider::class,

    // ترتیب اهمیتی ندارد؛ هر ماژول فقط پورت‌های خودش را می‌بندد.
    Modules\Shared\SharedServiceProvider::class,
    Modules\DealerNetwork\DealerNetworkServiceProvider::class,
    Modules\Catalog\CatalogServiceProvider::class,
    Modules\Pricing\PricingServiceProvider::class,
    Modules\Credit\CreditServiceProvider::class,
    Modules\Quota\QuotaServiceProvider::class,
    Modules\Ordering\OrderingServiceProvider::class,
    Modules\Invoicing\InvoicingServiceProvider::class,
];
