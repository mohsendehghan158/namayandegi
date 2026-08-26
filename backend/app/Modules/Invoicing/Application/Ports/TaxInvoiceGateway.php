<?php

declare(strict_types=1);

namespace Modules\Invoicing\Application\Ports;

use Modules\Invoicing\Domain\SubmissionReceipt;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoicePayload;

/**
 * پورت سامانهٔ صورتحساب الکترونیکی.
 *
 * روزی که مشخصات مودیان عوض شود یا سامانه جایگزین شود، فقط آداپتور
 * پشت این رابط تغییر می‌کند و تست قرارداد بلافاصله می‌گوید کجا فرق دارد.
 */
interface TaxInvoiceGateway
{
    /** @throws GatewayUnavailable */
    public function submit(TaxInvoicePayload $payload): SubmissionReceipt;

    /** @throws GatewayUnavailable */
    public function status(string $referenceId): SubmissionStatus;
}
