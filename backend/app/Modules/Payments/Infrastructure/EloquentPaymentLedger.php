<?php

declare(strict_types=1);

namespace Modules\Payments\Infrastructure;

use DateTimeImmutable;
use Illuminate\Support\Facades\DB;
use Modules\Payments\Application\Ports\PaymentLedger;
use Modules\Payments\Domain\AllocationPlan;
use Modules\Payments\Domain\OutstandingInvoice;
use Modules\Payments\Infrastructure\Eloquent\PaymentModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\PaymentId;

/**
 * فاکتورهای باز از جدول invoices خوانده می‌شوند — نه از مدل Eloquent
 * ماژول Invoicing. ارجاع بین‌ماژولی در سطح جدول است، نه در سطح کلاس.
 */
final class EloquentPaymentLedger implements PaymentLedger
{
    public function outstandingFor(DealerId $dealer): array
    {
        return DB::table('invoices')
            ->where('dealer_id', $dealer->value)
            ->whereRaw('gross_rials > settled_rials')
            ->orderBy('due_at')
            ->get()
            ->map(fn ($row) => new OutstandingInvoice(
                invoice: InvoiceId::from((int) $row->id),
                number: (string) $row->number,
                dueAt: new DateTimeImmutable((string) ($row->due_at ?? $row->issued_at)),
                outstanding: Money::rials((int) $row->gross_rials - (int) $row->settled_rials),
            ))
            ->values()
            ->all();
    }

    public function recordReceipt(DealerId $dealer, Money $amount, string $method, ?string $reference): PaymentId
    {
        $payment = PaymentModel::query()->create([
            'dealer_id' => $dealer->value,
            'amount_rials' => $amount->rials,
            'allocated_rials' => 0,
            'method' => $method,
            'reference' => $reference,
            'received_at' => now(),
        ]);

        return PaymentId::from((int) $payment->id);
    }

    public function applyPlan(PaymentId $payment, AllocationPlan $plan): void
    {
        foreach ($plan->allocations as $allocation) {
            DB::table('payment_allocations')->insert([
                'payment_id' => $payment->value,
                'invoice_id' => $allocation->invoice->value,
                'amount_rials' => $allocation->amount->rials,
                'created_at' => now(),
            ]);

            DB::table('invoices')
                ->where('id', $allocation->invoice->value)
                ->increment('settled_rials', $allocation->amount->rials);
        }

        PaymentModel::query()->withoutDealerScope()->whereKey($payment->value)->update([
            'allocated_rials' => $plan->allocatedTotal()->rials,
            'updated_at' => now(),
        ]);
    }
}
