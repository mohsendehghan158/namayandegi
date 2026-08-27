<?php

declare(strict_types=1);

namespace Modules\Invoicing\Application;

use DateTimeImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Catalog\Contracts\ProductDirectory;
use Modules\Credit\Contracts\CreditService;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Invoicing\Application\Ports\Invoices;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Invoicing\Jobs\SubmitTaxInvoice;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use Modules\Shared\Domain\ProductId;

/**
 * صدور فاکتور + نوشتن «قصد ارسال» در همان تراکنش.
 *
 * صدور صورتحساب یک الزام قانونی است و نباید به زنده بودن شبکه در لحظهٔ
 * کلیک کاربر گره بخورد؛ به همین دلیل اینجا هیچ فراخوانی HTTP نیست —
 * فقط یک ردیف در صندوق خروجی و یک job که بعداً تخلیه‌اش می‌کند.
 */
final class IssueInvoice
{
    public const float VAT_PERCENT = 10.0;

    public function __construct(
        private readonly Invoices $invoices,
        private readonly ProductDirectory $products,
        private readonly DealerDirectory $dealers,
        private readonly CreditService $credit,
    ) {}

    /** @param list<array{product_id:int,sku:string,name:string,quantity:int,unit_price_rials:int,discount_rials:int}> $lines */
    public function __invoke(
        DealerId $dealer,
        OrderId $order,
        array $lines,
        ?DateTimeImmutable $issuedAt = null,
        int $paymentTermDays = 0,
        ?Money $reservedAmount = null,
    ): InvoiceId {
        $issuedAt ??= new DateTimeImmutable;
        $profile = $this->dealers->profile($dealer);

        $payload = new TaxInvoicePayload(
            uid: strtoupper(Str::random(8)).'-'.$order->value,
            invoiceNumber: $this->invoices->nextNumber(),
            issuedAt: $issuedAt,
            buyerNationalId: '',
            buyerEconomicCode: '',
            buyerName: $profile->name,
            lines: $this->taxLines($lines),
        );

        $lineRefs = array_map(fn (array $l) => [
            'product_id' => $l['product_id'],
            'sku' => $l['sku'],
            'name' => $l['name'],
        ], $lines);

        $dueAt = $paymentTermDays > 0 ? $issuedAt->modify("+{$paymentTermDays} days") : $issuedAt;

        // رزرو روی مبلغ سفارش انجام شده بود، نه روی مبلغ فاکتور: مالیات
        // بر ارزش افزوده در لحظهٔ ثبت سفارش هنوز محاسبه نشده است.
        $reserved = $reservedAmount ?? $payload->net();

        return DB::transaction(function () use ($dealer, $order, $payload, $lineRefs, $dueAt, $reserved): InvoiceId {
            $invoice = $this->invoices->store($dealer, $order, $payload, $lineRefs, $dueAt);

            $this->credit->convertReservationToInvoice(
                $dealer,
                $reserved,
                $payload->gross(),
                $order,
                $invoice,
            );

            DB::afterCommit(fn () => SubmitTaxInvoice::dispatch($invoice->value));

            return $invoice;
        });
    }

    /**
     * @param  list<array{product_id:int,name:string,quantity:int,unit_price_rials:int,discount_rials:int}>  $lines
     * @return list<TaxInvoiceLine>
     */
    private function taxLines(array $lines): array
    {
        return array_map(function (array $line): TaxInvoiceLine {
            $product = $this->products->byId(ProductId::from($line['product_id']));

            return new TaxInvoiceLine(
                taxCode: $product->taxCode,
                description: $line['name'],
                quantity: $line['quantity'],
                unit: $product->unit,
                unitPrice: Money::rials($line['unit_price_rials']),
                discount: Money::rials($line['discount_rials']),
                vatPercent: self::VAT_PERCENT,
            );
        }, $lines);
    }
}
