<?php

declare(strict_types=1);

namespace Modules\Payments\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Payments\Application\Ports\PaymentLedger;
use Modules\Payments\Application\RecordReceipt;
use Modules\Payments\Domain\Allocation;
use Modules\Payments\Domain\AllocationPlan;
use Modules\Payments\Domain\PaymentAllocator;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;

final class AdminPaymentController
{
    public function __construct(
        private readonly PaymentLedger $ledger,
        private readonly PaymentAllocator $allocator,
    ) {}

    /** پیش‌نمایش تخصیص، بدون هیچ عوارض جانبی. */
    public function preview(Request $request): array
    {
        $validated = $request->validate([
            'dealer_id' => ['required', 'integer', 'min:1'],
            'amount_rials' => ['required', 'integer', 'min:1'],
        ]);

        $plan = $this->allocator->plan(
            Money::rials($validated['amount_rials']),
            $this->ledger->outstandingFor(DealerId::from($validated['dealer_id'])),
        );

        return ['data' => $this->planToArray($plan)];
    }

    public function store(Request $request, RecordReceipt $record): JsonResponse
    {
        $validated = $request->validate([
            'dealer_id' => ['required', 'integer', 'min:1'],
            'amount_rials' => ['required', 'integer', 'min:1'],
            'method' => ['required', 'string', 'in:transfer,cheque,cash,pos'],
            'reference' => ['nullable', 'string', 'max:191'],
        ]);

        $plan = $record(
            DealerId::from($validated['dealer_id']),
            Money::rials($validated['amount_rials']),
            $validated['method'],
            $validated['reference'] ?? null,
        );

        return new JsonResponse(['data' => $this->planToArray($plan)], 201);
    }

    /** @return array<string, mixed> */
    private function planToArray(AllocationPlan $plan): array
    {
        return [
            'allocations' => array_map(fn (Allocation $a) => [
                'invoice_id' => $a->invoice->value,
                'amount' => $a->amount->rials,
            ], $plan->allocations),
            'allocated_total' => $plan->allocatedTotal()->rials,
            'on_account' => $plan->unallocated->rials,
        ];
    }
}
