<?php

declare(strict_types=1);

namespace Modules\Credit\Http\Controllers;

use Illuminate\Http\Request;
use Modules\Credit\Contracts\CreditService;
use Modules\Credit\Domain\LedgerKind;
use Modules\Credit\Infrastructure\Eloquent\CreditLedgerEntryModel;
use Modules\Shared\Support\DealerContext;

/** کارت حساب نماینده: مانده + تفکیک مصرف از روی دفتر. */
final class PortalCreditController
{
    public function __construct(
        private readonly CreditService $credit,
        private readonly DealerContext $context,
    ) {}

    public function show(): array
    {
        $snapshot = $this->credit->snapshot($this->context->dealer());

        return [
            'data' => [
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

    public function statement(Request $request): array
    {
        $entries = CreditLedgerEntryModel::query()
            ->where('dealer_id', $this->context->dealer()->value)
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 30), 100));

        return [
            'data' => $entries->getCollection()->map(fn (CreditLedgerEntryModel $e) => [
                'id' => $e->id,
                'kind' => $e->kind,
                'kind_label' => LedgerKind::from($e->kind)->label(),
                'delta' => $e->delta_rials,
                'free_after' => $e->free_after_rials,
                'reason' => $e->reason,
                'meta' => $e->meta,
                'at' => $e->created_at?->toIso8601String(),
            ])->all(),
            'meta' => [
                'current_page' => $entries->currentPage(),
                'last_page' => $entries->lastPage(),
                'total' => $entries->total(),
            ],
        ];
    }
}
