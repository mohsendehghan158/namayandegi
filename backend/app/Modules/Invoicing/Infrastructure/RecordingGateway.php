<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure;

use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionReceipt;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoicePayload;

/**
 * پاسخ‌های واقعی را ضبط می‌کند تا بشود آفلاین بازپخششان کرد.
 *
 * وقتی سامانه در محیط آزمایشی بالا نیست، همین ضبط‌ها ورودی تست‌های
 * قرارداد می‌شوند.
 */
final class RecordingGateway implements TaxInvoiceGateway
{
    public function __construct(
        private readonly TaxInvoiceGateway $inner,
        private readonly string $cassettePath,
    ) {}

    public function submit(TaxInvoicePayload $payload): SubmissionReceipt
    {
        $receipt = $this->inner->submit($payload);

        $this->record('submit', $payload->uid, [
            'referenceId' => $receipt->referenceId,
            'status' => $receipt->status->value,
            'message' => $receipt->message,
        ]);

        return $receipt;
    }

    public function status(string $referenceId): SubmissionStatus
    {
        $status = $this->inner->status($referenceId);

        $this->record('status', $referenceId, ['status' => $status->value]);

        return $status;
    }

    /** @param array<string, mixed> $data */
    private function record(string $kind, string $key, array $data): void
    {
        if (! is_dir(dirname($this->cassettePath))) {
            mkdir(dirname($this->cassettePath), 0o755, true);
        }

        file_put_contents(
            $this->cassettePath,
            json_encode(compact('kind', 'key', 'data'), JSON_UNESCAPED_UNICODE).PHP_EOL,
            FILE_APPEND,
        );
    }
}
