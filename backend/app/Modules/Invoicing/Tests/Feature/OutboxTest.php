<?php

declare(strict_types=1);

namespace Modules\Invoicing\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\Credit\Contracts\CreditService;
use Modules\Credit\Infrastructure\Eloquent\CreditLedgerEntryModel;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\Invoicing\Application\IssueInvoice;
use Modules\Invoicing\Application\PayloadHydrator;
use Modules\Invoicing\Application\Ports\GatewayUnavailable;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionReceipt;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Invoicing\Infrastructure\Eloquent\TaxSubmissionModel;
use Modules\Invoicing\Jobs\SubmitTaxInvoice;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

final class OutboxTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function issuing_an_invoice_writes_the_intent_to_send_in_the_same_transaction(): void
    {
        Queue::fake();

        [$dealer, $product] = $this->fixtures();

        $invoice = app(IssueInvoice::class)(
            dealer: $dealer->id(),
            order: OrderId::from(1),
            lines: $this->lines($product),
            paymentTermDays: 30,
        );

        $this->assertDatabaseHas('tax_invoice_outbox', [
            'invoice_id' => $invoice->value,
            'status' => SubmissionStatus::Pending->value,
            'attempts' => 0,
        ]);

        // هیچ فراخوانی شبکه‌ای در چرخهٔ درخواست انجام نشده؛ فقط یک job.
        Queue::assertPushed(SubmitTaxInvoice::class);
    }

    #[Test]
    public function draining_the_outbox_records_the_reference_and_stops_retrying(): void
    {
        [$dealer, $product] = $this->fixtures();

        $invoice = app(IssueInvoice::class)(
            dealer: $dealer->id(),
            order: OrderId::from(1),
            lines: $this->lines($product),
        );

        // صف sync است، پس job همان‌جا اجرا شده است.
        $row = TaxSubmissionModel::query()->where('invoice_id', $invoice->value)->firstOrFail();

        $this->assertSame(SubmissionStatus::Submitted->value, $row->status);
        $this->assertNotNull($row->reference_id);
        $this->assertSame(1, $row->attempts);
    }

    #[Test]
    public function a_dead_gateway_leaves_the_row_for_the_next_attempt_instead_of_losing_the_invoice(): void
    {
        $this->app->instance(TaxInvoiceGateway::class, new class implements TaxInvoiceGateway
        {
            public function submit(TaxInvoicePayload $payload): SubmissionReceipt
            {
                throw new GatewayUnavailable('سامانه در دسترس نیست.');
            }

            public function status(string $referenceId): SubmissionStatus
            {
                throw new GatewayUnavailable('سامانه در دسترس نیست.');
            }
        });

        [$dealer, $product] = $this->fixtures();

        try {
            app(IssueInvoice::class)(
                dealer: $dealer->id(),
                order: OrderId::from(1),
                lines: $this->lines($product),
            );
        } catch (GatewayUnavailable) {
            // صف sync خطا را بالا می‌آورد؛ در صف واقعی، تلاش مجدد می‌شود.
        }

        $row = TaxSubmissionModel::query()->firstOrFail();

        // فاکتور و قصد ارسالش سر جایشان‌اند — هیچ صورتحسابی گم نشده.
        $this->assertDatabaseCount('invoices', 1);
        $this->assertSame(SubmissionStatus::Failed->value, $row->status);
        $this->assertSame('سامانه در دسترس نیست.', $row->last_error);
        $this->assertSame(1, $row->attempts);
    }

    #[Test]
    public function the_job_does_nothing_for_an_already_settled_submission(): void
    {
        [$dealer, $product] = $this->fixtures();

        $invoice = app(IssueInvoice::class)(
            dealer: $dealer->id(),
            order: OrderId::from(1),
            lines: $this->lines($product),
        );

        $row = TaxSubmissionModel::query()->where('invoice_id', $invoice->value)->firstOrFail();
        $row->forceFill(['status' => SubmissionStatus::Accepted->value])->save();

        app(SubmitTaxInvoice::class, ['invoiceId' => $invoice->value])
            ->handle(app(TaxInvoiceGateway::class), app(PayloadHydrator::class));

        $this->assertSame(1, $row->refresh()->attempts, 'سند نهایی‌شده نباید دوباره ارسال شود.');
    }

    #[Test]
    public function issuing_an_invoice_moves_the_reservation_to_invoiced_debt(): void
    {
        [$dealer, $product] = $this->fixtures();
        $credit = app(CreditService::class);

        // رزرو روی مبلغ سفارش (بدون مالیات) انجام می‌شود.
        $orderTotal = Money::rials(1_950_000);
        $credit->reserve($dealer->id(), $orderTotal, OrderId::from(1));
        $this->assertSame(1_950_000, $credit->snapshot($dealer->id())->reserved->rials);

        app(IssueInvoice::class)(
            dealer: $dealer->id(),
            order: OrderId::from(1),
            lines: $this->lines($product),
            reservedAmount: $orderTotal,
        );

        $snapshot = $credit->snapshot($dealer->id());

        // رزرو دقیقاً به اندازهٔ چیزی که گرفته شده بود آزاد می‌شود — نه به
        // اندازهٔ مبلغ فاکتور، وگرنه ستون رزرو منفی می‌شد.
        $this->assertSame(0, $snapshot->reserved->rials);
        $this->assertFalse($snapshot->reserved->isNegative());

        // بدهی برابر مبلغ ناخالص فاکتور است: مالیات هم اعتبار مصرف می‌کند.
        $this->assertSame(2_145_000, $snapshot->invoiced->rials);
        $this->assertSame(2_145_000, $snapshot->limit->minus($snapshot->free)->rials);
    }

    #[Test]
    public function the_vat_difference_is_visible_in_the_ledger_rather_than_hidden(): void
    {
        [$dealer, $product] = $this->fixtures();
        $orderTotal = Money::rials(1_950_000);

        app(CreditService::class)->reserve($dealer->id(), $orderTotal, OrderId::from(1));

        app(IssueInvoice::class)(
            dealer: $dealer->id(),
            order: OrderId::from(1),
            lines: $this->lines($product),
            reservedAmount: $orderTotal,
        );

        $posted = CreditLedgerEntryModel::query()
            ->where('kind', 'invoice_posted')
            ->firstOrFail();

        $this->assertSame(-2_145_000, $posted->delta_rials);
        $this->assertSame(195_000, $posted->meta['vat']);
    }

    /** @return array{0: Dealer, 1: Product} */
    private function fixtures(): array
    {
        return [$this->dealerWithCredit(), Product::factory()->create()];
    }

    /** @return list<array{product_id:int,sku:string,name:string,quantity:int,unit_price_rials:int,discount_rials:int}> */
    private function lines(Product $product): array
    {
        return [[
            'product_id' => $product->id,
            'sku' => $product->sku,
            'name' => $product->name,
            'quantity' => 2,
            'unit_price_rials' => 1_000_000,
            'discount_rials' => 50_000,
        ]];
    }
}
