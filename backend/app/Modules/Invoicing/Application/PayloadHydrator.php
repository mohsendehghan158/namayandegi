<?php

declare(strict_types=1);

namespace Modules\Invoicing\Application;

use DateTimeImmutable;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Shared\Domain\Money;

/** بازسازی payload از ردیف صندوق خروجی، بدون خواندن دوبارهٔ کاتالوگ. */
final class PayloadHydrator
{
    /** @param array<string, mixed> $stored */
    public function hydrate(array $stored): TaxInvoicePayload
    {
        return new TaxInvoicePayload(
            uid: $stored['uid'],
            invoiceNumber: $stored['invoice_number'],
            issuedAt: new DateTimeImmutable($stored['issued_at']),
            buyerNationalId: (string) $stored['buyer_national_id'],
            buyerEconomicCode: (string) $stored['buyer_economic_code'],
            buyerName: (string) $stored['buyer_name'],
            lines: array_map(fn (array $l) => new TaxInvoiceLine(
                taxCode: $l['tax_code'],
                description: $l['description'],
                quantity: (int) $l['quantity'],
                unit: $l['unit'],
                unitPrice: Money::rials((int) $l['unit_price_rials']),
                discount: Money::rials((int) $l['discount_rials']),
                vatPercent: (float) $l['vat_percent'],
            ), $stored['lines']),
        );
    }
}
