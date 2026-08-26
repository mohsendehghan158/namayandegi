<?php

declare(strict_types=1);

namespace Modules\Payments\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Payments\Application\Ports\ChequeInquiryGateway;
use Modules\Payments\Application\Ports\InquiryUnavailable;
use Modules\Payments\Domain\ChequeStatus;
use Modules\Payments\Infrastructure\Eloquent\ChequeModel;
use Modules\Shared\Support\DealerContext;

final class PortalChequeController
{
    public function __construct(private readonly DealerContext $context) {}

    public function index(Request $request): array
    {
        $cheques = ChequeModel::query()
            ->orderBy('due_at')
            ->paginate(perPage: min($request->integer('per_page', 20), 100));

        return [
            'data' => $cheques->getCollection()->map(fn (ChequeModel $c) => [
                'sayad_id' => $c->sayad_id,
                'amount' => $c->amount_rials,
                'due_at' => $c->due_at?->format('Y-m-d'),
                'bank_name' => $c->bank_name,
                'status' => $c->status,
                'status_label' => ChequeStatus::from($c->status)->label(),
            ])->all(),
            'meta' => ['total' => $cheques->total()],
        ];
    }

    public function store(Request $request, ChequeInquiryGateway $gateway): JsonResponse
    {
        $validated = $request->validate([
            'sayad_id' => ['required', 'digits:16', 'unique:cheques,sayad_id'],
        ]);

        try {
            $inquiry = $gateway->inquire($validated['sayad_id']);
        } catch (InquiryUnavailable $e) {
            return new JsonResponse(['message' => $e->getMessage(), 'code' => 'sayad_unavailable'], 503);
        }

        $cheque = ChequeModel::query()->create([
            'dealer_id' => $this->context->dealer()->value,
            'sayad_id' => $inquiry->sayadId,
            'amount_rials' => $inquiry->amount->rials,
            'due_at' => $inquiry->dueAt,
            'drawer_name' => $inquiry->drawerName,
            'bank_name' => $inquiry->bankName,
            'blocked' => $inquiry->blocked,
            'status' => ChequeStatus::Inquired->value,
            'inquired_at' => now(),
        ]);

        return new JsonResponse(['data' => ['sayad_id' => $cheque->sayad_id, 'blocked' => $cheque->blocked]], 201);
    }

    public function show(ChequeModel $cheque): array
    {
        return [
            'data' => [
                'sayad_id' => $cheque->sayad_id,
                'amount' => $cheque->amount_rials,
                'due_at' => $cheque->due_at?->format('Y-m-d'),
                'drawer_name' => $cheque->drawer_name,
                'bank_name' => $cheque->bank_name,
                'blocked' => $cheque->blocked,
                'status' => $cheque->status,
                'status_label' => ChequeStatus::from($cheque->status)->label(),
            ],
        ];
    }
}
