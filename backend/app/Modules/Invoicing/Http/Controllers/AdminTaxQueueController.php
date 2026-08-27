<?php

declare(strict_types=1);

namespace Modules\Invoicing\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Infrastructure\Eloquent\TaxSubmissionModel;
use Modules\Invoicing\Jobs\SubmitTaxInvoice;

/** صف صدور و ارسال صورتحساب الکترونیکی، با وضعیت هر سند و دلیل رد شدن. */
final class AdminTaxQueueController
{
    public function index(Request $request): array
    {
        $rows = TaxSubmissionModel::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 25), 100));

        return [
            'data' => $rows->getCollection()->map(fn (TaxSubmissionModel $row) => [
                'invoice_id' => $row->invoice_id,
                'uid' => $row->uid,
                'status' => $row->status,
                'status_label' => SubmissionStatus::from($row->status)->label(),
                'reference_id' => $row->reference_id,
                'attempts' => $row->attempts,
                'last_error' => $row->last_error,
                'submitted_at' => $row->submitted_at?->toIso8601String(),
            ])->all(),
            'meta' => ['total' => $rows->total(), 'current_page' => $rows->currentPage()],
        ];
    }

    /** مسیر اصلاح: سندی که رد شده یا خطا خورده، دوباره به صف می‌رود. */
    public function retry(int $invoice): JsonResponse
    {
        $row = TaxSubmissionModel::query()->where('invoice_id', $invoice)->firstOrFail();

        $row->forceFill(['status' => SubmissionStatus::Pending->value, 'last_error' => null])->save();

        SubmitTaxInvoice::dispatch($invoice);

        return new JsonResponse(null, 202);
    }
}
