<?php

declare(strict_types=1);

namespace Modules\Invoicing\Tests\Unit;

use DateTimeImmutable;
use InvalidArgumentException;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class TaxInvoicePayloadTest extends TestCase
{
    #[Test]
    public function totals_come_from_the_lines(): void
    {
        $payload = $this->payload([
            $this->line(quantity: 2, unit: 1_000_000, discount: 100_000),
            $this->line(quantity: 1, unit: 500_000, discount: 0),
        ]);

        $this->assertSame(2_400_000, $payload->net()->rials);
        $this->assertSame(240_000, $payload->vat()->rials);
        $this->assertSame(2_640_000, $payload->gross()->rials);
    }

    #[Test]
    public function a_line_without_a_tax_code_cannot_be_built(): void
    {
        // بهتر است اینجا بترکد تا اینکه سه روز بعد در صف مودیان رد شود.
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('شناسهٔ کالا/خدمت');

        new TaxInvoiceLine(
            taxCode: '  ',
            description: 'کالا',
            quantity: 1,
            unit: 'عدد',
            unitPrice: Money::rials(1000),
            discount: Money::zero(),
            vatPercent: 10.0,
        );
    }

    #[Test]
    public function an_invoice_without_lines_cannot_be_built(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->payload([]);
    }

    /** @param list<TaxInvoiceLine> $lines */
    private function payload(array $lines): TaxInvoicePayload
    {
        return new TaxInvoicePayload(
            uid: 'A1B2C3D4',
            invoiceNumber: 'INV-202602-00001',
            issuedAt: new DateTimeImmutable('2026-02-01'),
            buyerNationalId: '1234567890',
            buyerEconomicCode: '411111111111',
            buyerName: 'نمایندگی البرز',
            lines: $lines,
        );
    }

    private function line(int $quantity, int $unit, int $discount): TaxInvoiceLine
    {
        return new TaxInvoiceLine(
            taxCode: '2710123456789',
            description: 'کالای نمونه',
            quantity: $quantity,
            unit: 'عدد',
            unitPrice: Money::rials($unit),
            discount: Money::rials($discount),
            vatPercent: 10.0,
        );
    }
}
