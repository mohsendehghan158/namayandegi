<?php

declare(strict_types=1);

namespace Modules\Payments;

use Modules\Payments\Application\Ports\ChequeInquiryGateway;
use Modules\Payments\Application\Ports\PaymentLedger;
use Modules\Payments\Infrastructure\EloquentPaymentLedger;
use Modules\Payments\Infrastructure\FakeChequeInquiryGateway;
use Modules\Payments\Infrastructure\SayadGateway;
use Modules\Shared\Support\ModuleServiceProvider;

final class PaymentsServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(PaymentLedger::class, EloquentPaymentLedger::class);

        $this->app->singleton(ChequeInquiryGateway::class, function ($app) {
            $config = $app['config']->get('sayad');

            return $config['enabled']
                ? new SayadGateway($config['base_url'], $config['token'], $config['timeout'])
                : new FakeChequeInquiryGateway;
        });
    }
}
