<?php

declare(strict_types=1);

namespace Modules\Payments\Application;

use Illuminate\Support\Facades\DB;
use Modules\Credit\Contracts\CreditService;
use Modules\Payments\Application\Ports\PaymentLedger;
use Modules\Payments\Domain\AllocationPlan;
use Modules\Payments\Domain\PaymentAllocator;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;

/**
 * ثبت فیش و تخصیصش به فاکتورهای باز.
 *
 * اعتبار آزاد فقط به‌اندازهٔ بخش تخصیص‌یافته برمی‌گردد؛ مبلغ علی‌الحساب
 * هنوز بدهی هیچ فاکتوری را نپوشانده و نباید سقف را باز کند.
 */
final class RecordReceipt
{
    public function __construct(
        private readonly PaymentLedger $ledger,
        private readonly PaymentAllocator $allocator,
        private readonly CreditService $credit,
    ) {}

    public function __invoke(
        DealerId $dealer,
        Money $amount,
        string $method,
        ?string $reference = null,
    ): AllocationPlan {
        return DB::transaction(function () use ($dealer, $amount, $method, $reference): AllocationPlan {
            $plan = $this->allocator->plan($amount, $this->ledger->outstandingFor($dealer));

            $payment = $this->ledger->recordReceipt($dealer, $amount, $method, $reference);
            $this->ledger->applyPlan($payment, $plan);

            foreach ($plan->allocations as $allocation) {
                $this->credit->recordPayment($dealer, $allocation->amount, $allocation->invoice);
            }

            return $plan;
        });
    }
}
