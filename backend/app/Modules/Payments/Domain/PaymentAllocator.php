<?php

declare(strict_types=1);

namespace Modules\Payments\Domain;

use Modules\Shared\Domain\Money;

/**
 * تخصیص یک فیش به فاکتورهای باز.
 *
 * قاعده: قدیمی‌ترین سررسید اول. اگر فیش کمتر از یک فاکتور باشد، همان
 * فاکتور جزئی تسویه می‌شود؛ باقی‌ماندهٔ فیش به‌عنوان «علی‌الحساب» می‌ماند.
 *
 * این کلاس عمداً هیچ چیزی نمی‌نویسد — چون همین منطق باید بتواند به‌صورت
 * «پیش‌نمایش تخصیص» هم به کاربر نشان داده شود، بدون هیچ عوارض جانبی.
 */
final class PaymentAllocator
{
    /** @param list<OutstandingInvoice> $invoices */
    public function plan(Money $receipt, array $invoices): AllocationPlan
    {
        usort($invoices, fn (OutstandingInvoice $a, OutstandingInvoice $b) => $a->dueAt <=> $b->dueAt);

        $remaining = $receipt;
        $allocations = [];

        foreach ($invoices as $invoice) {
            if ($remaining->rials <= 0) {
                break;
            }

            if ($invoice->outstanding->rials <= 0) {
                continue;
            }

            $amount = Money::min($remaining, $invoice->outstanding);

            $allocations[] = new Allocation($invoice->invoice, $amount);
            $remaining = $remaining->minus($amount);
        }

        return new AllocationPlan($allocations, $remaining);
    }
}
