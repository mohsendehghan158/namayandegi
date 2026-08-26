<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure;

use DateTimeImmutable;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionReceipt;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoicePayload;

/**
 * بدل درون‌حافظه‌ای برای تست و توسعهٔ محلی.
 *
 * تا وقتی گواهی امضا آماده نشده، کل چرخهٔ فاکتور با همین قابل ساخت و
 * تست است — و چون همان تست قرارداد را پاس می‌کند، رفتارش با نسخهٔ واقعی
 * یکی می‌ماند.
 */
final class FakeTaxInvoiceGateway implements TaxInvoiceGateway
{
    /** @var array<string, SubmissionReceipt> کلید: uid */
    private array $byUid = [];

    /** @var array<string, SubmissionStatus> کلید: referenceId */
    private array $statuses = [];

    private int $counter = 0;

    public function submit(TaxInvoicePayload $payload): SubmissionReceipt
    {
        if (isset($this->byUid[$payload->uid])) {
            return $this->byUid[$payload->uid];
        }

        $reference = sprintf('FAKE-%s-%04d', substr(sha1($payload->uid), 0, 8), ++$this->counter);

        $receipt = new SubmissionReceipt(
            referenceId: $reference,
            status: SubmissionStatus::Submitted,
            at: new DateTimeImmutable,
        );

        $this->statuses[$reference] = SubmissionStatus::Accepted;

        return $this->byUid[$payload->uid] = $receipt;
    }

    public function status(string $referenceId): SubmissionStatus
    {
        return $this->statuses[$referenceId] ?? SubmissionStatus::Failed;
    }

    /** فقط برای تست: وادار کردن سامانه به رد کردن یک صورتحساب. */
    public function willReject(string $referenceId): void
    {
        $this->statuses[$referenceId] = SubmissionStatus::Rejected;
    }
}
