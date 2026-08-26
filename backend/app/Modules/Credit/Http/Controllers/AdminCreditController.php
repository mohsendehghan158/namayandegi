<?php

declare(strict_types=1);

namespace Modules\Credit\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Credit\Application\AdjustCreditLimit;
use Modules\Credit\Application\ReleaseCreditBlock;
use Modules\Credit\Contracts\CreditService;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\Reason;

final class AdminCreditController
{
    public function __construct(private readonly CreditService $credit) {}

    public function show(int $dealer): array
    {
        $snapshot = $this->credit->snapshot(DealerId::from($dealer));

        return [
            'data' => [
                'dealer_id' => $dealer,
                'limit' => $snapshot->limit->rials,
                'reserved' => $snapshot->reserved->rials,
                'invoiced' => $snapshot->invoiced->rials,
                'overdue' => $snapshot->overdue->rials,
                'free' => $snapshot->free->rials,
                'utilization_percent' => $snapshot->utilizationPercent,
                'blocked' => $snapshot->blocked,
            ],
        ];
    }

    /**
     * دلیل در اعتبارسنجی هم اجباری است، ولی ضمانت اصلی امضای
     * ReleaseCreditBlock است: بدون Reason اصلاً قابل صدا زدن نیست.
     */
    public function releaseBlock(Request $request, int $dealer, ReleaseCreditBlock $release): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:500'],
        ]);

        $release(DealerId::from($dealer), new Reason($validated['reason']), $request->user()->userId());

        return new JsonResponse(null, 204);
    }

    public function setLimit(Request $request, int $dealer, AdjustCreditLimit $adjust): JsonResponse
    {
        $validated = $request->validate([
            'limit_rials' => ['required', 'integer', 'min:0'],
            'reason' => ['required', 'string', 'min:10', 'max:500'],
        ]);

        $adjust(
            DealerId::from($dealer),
            Money::rials($validated['limit_rials']),
            new Reason($validated['reason']),
            $request->user()->userId(),
        );

        return new JsonResponse(null, 204);
    }
}
