<?php

declare(strict_types=1);

namespace Modules\Invoicing\Tests\Contract;

use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Infrastructure\FakeTaxInvoiceGateway;

/** دو خط کد، همان قرارداد. */
final class FakeGatewayTest extends TaxInvoiceGatewayContract
{
    private ?TaxInvoiceGateway $gateway = null;

    protected function gateway(): TaxInvoiceGateway
    {
        return $this->gateway ??= new FakeTaxInvoiceGateway;
    }
}
