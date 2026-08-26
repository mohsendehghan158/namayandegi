<?php

declare(strict_types=1);

namespace Modules\Payments\Tests\Unit;

use DateTimeImmutable;
use Modules\Payments\Domain\OutstandingInvoice;
use Modules\Payments\Domain\PaymentAllocator;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class PaymentAllocatorTest extends TestCase
{
    #[Test]
    public function a_receipt_settles_the_oldest_due_invoice_first(): void
    {
        $plan = (new PaymentAllocator)->plan(Money::rials(15_000_000), [
            $this->invoice(2, '2026-03-01', 10_000_000),
            $this->invoice(1, '2026-01-01', 8_000_000),
            $this->invoice(3, '2026-05-01', 20_000_000),
        ]);

        $this->assertCount(2, $plan->allocations);
        $this->assertSame(1, $plan->allocations[0]->invoice->value);
        $this->assertSame(8_000_000, $plan->allocations[0]->amount->rials);
        $this->assertSame(2, $plan->allocations[1]->invoice->value);
        $this->assertSame(7_000_000, $plan->allocations[1]->amount->rials);
        $this->assertSame(0, $plan->unallocated->rials);
    }

    #[Test]
    public function money_beyond_the_open_invoices_stays_on_account(): void
    {
        $plan = (new PaymentAllocator)->plan(Money::rials(30_000_000), [
            $this->invoice(1, '2026-01-01', 8_000_000),
        ]);

        $this->assertSame(8_000_000, $plan->allocatedTotal()->rials);
        $this->assertSame(22_000_000, $plan->unallocated->rials);
        $this->assertTrue($plan->hasCredit());
    }

    #[Test]
    public function the_plan_never_allocates_more_than_the_receipt(): void
    {
        $receipt = Money::rials(5_000_000);

        $plan = (new PaymentAllocator)->plan($receipt, [
            $this->invoice(1, '2026-01-01', 8_000_000),
            $this->invoice(2, '2026-02-01', 8_000_000),
        ]);

        $this->assertSame($receipt->rials, $plan->allocatedTotal()->plus($plan->unallocated)->rials);
        $this->assertCount(1, $plan->allocations);
    }

    #[Test]
    public function fully_settled_invoices_are_skipped(): void
    {
        $plan = (new PaymentAllocator)->plan(Money::rials(5_000_000), [
            $this->invoice(1, '2026-01-01', 0),
            $this->invoice(2, '2026-02-01', 3_000_000),
        ]);

        $this->assertCount(1, $plan->allocations);
        $this->assertSame(2, $plan->allocations[0]->invoice->value);
        $this->assertSame(2_000_000, $plan->unallocated->rials);
    }

    #[Test]
    public function a_receipt_with_no_open_invoices_is_entirely_on_account(): void
    {
        $plan = (new PaymentAllocator)->plan(Money::rials(5_000_000), []);

        $this->assertSame([], $plan->allocations);
        $this->assertSame(5_000_000, $plan->unallocated->rials);
    }

    private function invoice(int $id, string $due, int $outstanding): OutstandingInvoice
    {
        return new OutstandingInvoice(
            invoice: InvoiceId::from($id),
            number: "INV-{$id}",
            dueAt: new DateTimeImmutable($due),
            outstanding: Money::rials($outstanding),
        );
    }
}
