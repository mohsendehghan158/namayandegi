<?php

declare(strict_types=1);

namespace Modules\Invoicing\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Modules\Invoicing\Application\PayloadHydrator;
use Modules\Invoicing\Application\Ports\GatewayUnavailable;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Infrastructure\Eloquent\TaxSubmissionModel;

/**
 * تخلیهٔ صندوق خروجی. تنها جایی که با مودیان حرف می‌زند.
 */
final class SubmitTaxInvoice implements ShouldQueue
{
    use Queueable;

    public int $tries = 8;

    public function __construct(public readonly int $invoiceId) {}

    /** backoff نمایی: شبکه‌ای که الان قطع است، ثانیهٔ بعد هم قطع است. */
    public function backoff(): array
    {
        return [10, 30, 60, 300, 900, 1800, 3600];
    }

    public function handle(TaxInvoiceGateway $gateway, PayloadHydrator $hydrator): void
    {
        $row = TaxSubmissionModel::query()->where('invoice_id', $this->invoiceId)->first();

        if ($row === null || SubmissionStatus::from($row->status)->isFinal()) {
            return;
        }

        $row->increment('attempts');

        try {
            $receipt = $gateway->submit($hydrator->hydrate($row->payload));
        } catch (GatewayUnavailable $e) {
            $row->forceFill([
                'status' => SubmissionStatus::Failed->value,
                'last_error' => $e->getMessage(),
            ])->save();

            throw $e; // صف دوباره تلاش می‌کند
        }

        $row->forceFill([
            'status' => $receipt->status->value,
            'reference_id' => $receipt->referenceId,
            'submitted_at' => now(),
            'last_error' => $receipt->message,
            'settled_at' => $receipt->status->isFinal() ? now() : null,
        ])->save();
    }
}
