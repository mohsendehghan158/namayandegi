<?php

declare(strict_types=1);

namespace Modules\Invoicing;

use Illuminate\Support\Facades\Event;
use Modules\Invoicing\Application\Ports\Invoices;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Infrastructure\EloquentInvoices;
use Modules\Invoicing\Infrastructure\FakeTaxInvoiceGateway;
use Modules\Invoicing\Infrastructure\ModianGateway;
use Modules\Invoicing\Listeners\IssueInvoiceOnDelivery;
use Modules\Ordering\Events\OrderDelivered;
use Modules\Shared\Support\ModuleServiceProvider;

final class InvoicingServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(Invoices::class, EloquentInvoices::class);

        // بدل، پیش‌فرض توسعه و تست است. اتصال واقعی وقتی روشن می‌شود که
        // گواهی امضا آماده باشد — نه یک روز زودتر.
        $this->app->singleton(TaxInvoiceGateway::class, function ($app) {
            $config = $app['config']->get('modian');

            if (! $config['enabled']) {
                return new FakeTaxInvoiceGateway;
            }

            return new ModianGateway(
                baseUrl: $config['base_url'],
                memoryToken: $config['token'],
                economicCode: $config['economic_code'],
                timeoutSeconds: $config['timeout'],
            );
        });
    }

    protected function subscribe(): void
    {
        Event::listen(OrderDelivered::class, IssueInvoiceOnDelivery::class);
    }
}
