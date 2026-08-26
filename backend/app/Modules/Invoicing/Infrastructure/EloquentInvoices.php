<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure;

use DateTimeImmutable;
use Modules\Invoicing\Application\Ports\Invoices;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceLineModel;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceModel;
use Modules\Invoicing\Infrastructure\Eloquent\TaxSubmissionModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use RuntimeException;

final class EloquentInvoices implements Invoices
{
    public function nextNumber(): string
    {
        return 'INV-'.now()->format('Ym').'-'.str_pad(
            (string) (InvoiceModel::query()->withoutDealerScope()->count() + 1),
            5,
            '0',
            STR_PAD_LEFT,
        );
    }

    public function store(
        DealerId $dealer,
        OrderId $order,
        TaxInvoicePayload $payload,
        array $lineRefs,
        ?DateTimeImmutable $dueAt,
    ): InvoiceId {
        $invoice = InvoiceModel::query()->create([
            'dealer_id' => $dealer->value,
            'order_id' => $order->value,
            'number' => $payload->invoiceNumber,
            'uid' => $payload->uid,
            'net_rials' => $payload->net()->rials,
            'vat_rials' => $payload->vat()->rials,
            'gross_rials' => $payload->gross()->rials,
            'issued_at' => $payload->issuedAt,
            'due_at' => $dueAt,
        ]);

        foreach ($payload->lines as $index => $line) {
            InvoiceLineModel::query()->create([
                'invoice_id' => $invoice->id,
                'product_id' => $lineRefs[$index]['product_id'],
                'sku' => $lineRefs[$index]['sku'],
                'name' => $lineRefs[$index]['name'],
                'tax_code' => $line->taxCode,
                'unit' => $line->unit,
                'quantity' => $line->quantity,
                'unit_price_rials' => $line->unitPrice->rials,
                'discount_rials' => $line->discount->rials,
                'vat_percent' => $line->vatPercent,
            ]);
        }

        // قصد ارسال، در همان تراکنش فاکتور. اگر سرور همین‌جا بمیرد،
        // ردیف باقی می‌ماند و job بعدی تخلیه‌اش می‌کند.
        TaxSubmissionModel::query()->create([
            'invoice_id' => $invoice->id,
            'uid' => $payload->uid,
            'status' => SubmissionStatus::Pending->value,
            'payload' => $this->serialize($payload),
        ]);

        return $invoice->invoiceId();
    }

    public function grossOf(InvoiceId $invoice): Money
    {
        $row = InvoiceModel::query()->withoutDealerScope()->find($invoice->value)
            ?? throw new RuntimeException("فاکتور {$invoice->value} یافت نشد.");

        return Money::rials((int) $row->gross_rials);
    }

    /** @return array<string, mixed> */
    private function serialize(TaxInvoicePayload $payload): array
    {
        return [
            'uid' => $payload->uid,
            'invoice_number' => $payload->invoiceNumber,
            'issued_at' => $payload->issuedAt->format(DATE_ATOM),
            'buyer_national_id' => $payload->buyerNationalId,
            'buyer_economic_code' => $payload->buyerEconomicCode,
            'buyer_name' => $payload->buyerName,
            'lines' => array_map(fn (TaxInvoiceLine $l) => [
                'tax_code' => $l->taxCode,
                'description' => $l->description,
                'quantity' => $l->quantity,
                'unit' => $l->unit,
                'unit_price_rials' => $l->unitPrice->rials,
                'discount_rials' => $l->discount->rials,
                'vat_percent' => $l->vatPercent,
            ], $payload->lines),
        ];
    }
}
