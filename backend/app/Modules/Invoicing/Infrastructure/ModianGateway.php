<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure;

use DateTimeImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Modules\Invoicing\Application\Ports\GatewayUnavailable;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionReceipt;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;

/**
 * آداپتور واقعی سامانه مودیان.
 *
 * هرگز داخل چرخهٔ درخواست کاربر صدا زده نمی‌شود؛ فقط از صف. امضای دیجیتال
 * و گواهی، جزئیات همین کلاس‌اند و بیرون از آن دیده نمی‌شوند.
 */
final class ModianGateway implements TaxInvoiceGateway
{
    public function __construct(
        private readonly string $baseUrl,
        private readonly string $memoryToken,
        private readonly string $economicCode,
        private readonly int $timeoutSeconds = 20,
    ) {}

    public function submit(TaxInvoicePayload $payload): SubmissionReceipt
    {
        try {
            $response = Http::baseUrl($this->baseUrl)
                ->timeout($this->timeoutSeconds)
                ->withToken($this->memoryToken)
                // خودِ سامانه هم روی uid یکتاست؛ این هدر لایهٔ دوم است.
                ->withHeaders(['X-Request-Id' => $payload->uid])
                ->post('/invoices', $this->body($payload));
        } catch (ConnectionException $e) {
            throw new GatewayUnavailable('اتصال به سامانه مودیان برقرار نشد.', previous: $e);
        }

        if ($response->serverError() || $response->status() === 429) {
            throw new GatewayUnavailable("سامانه مودیان پاسخ {$response->status()} داد.");
        }

        if ($response->clientError()) {
            return new SubmissionReceipt(
                referenceId: (string) $response->json('referenceNumber', $payload->uid),
                status: SubmissionStatus::Rejected,
                at: new DateTimeImmutable,
                message: (string) $response->json('message', 'صورتحساب رد شد.'),
            );
        }

        return new SubmissionReceipt(
            referenceId: (string) $response->json('referenceNumber'),
            status: SubmissionStatus::Submitted,
            at: new DateTimeImmutable,
        );
    }

    public function status(string $referenceId): SubmissionStatus
    {
        try {
            $response = Http::baseUrl($this->baseUrl)
                ->timeout($this->timeoutSeconds)
                ->withToken($this->memoryToken)
                ->get("/invoices/{$referenceId}");
        } catch (ConnectionException $e) {
            throw new GatewayUnavailable('اتصال به سامانه مودیان برقرار نشد.', previous: $e);
        }

        if ($response->serverError()) {
            throw new GatewayUnavailable("سامانه مودیان پاسخ {$response->status()} داد.");
        }

        return match ((string) $response->json('status')) {
            'ACCEPTED', 'SUCCESS' => SubmissionStatus::Accepted,
            'REJECTED' => SubmissionStatus::Rejected,
            'IN_PROGRESS', 'PENDING' => SubmissionStatus::Submitted,
            default => SubmissionStatus::Failed,
        };
    }

    /** @return array<string, mixed> */
    private function body(TaxInvoicePayload $payload): array
    {
        return [
            'uid' => $payload->uid,
            'sellerEconomicCode' => $this->economicCode,
            'invoiceNumber' => $payload->invoiceNumber,
            'issuedAt' => $payload->issuedAt->format(DATE_ATOM),
            'buyer' => [
                'nationalId' => $payload->buyerNationalId,
                'economicCode' => $payload->buyerEconomicCode,
                'name' => $payload->buyerName,
            ],
            'totals' => [
                'net' => $payload->net()->rials,
                'vat' => $payload->vat()->rials,
                'gross' => $payload->gross()->rials,
            ],
            'lines' => array_map(fn (TaxInvoiceLine $line) => [
                'taxCode' => $line->taxCode,
                'description' => $line->description,
                'quantity' => $line->quantity,
                'unit' => $line->unit,
                'unitPrice' => $line->unitPrice->rials,
                'discount' => $line->discount->rials,
                'vatPercent' => $line->vatPercent,
                'net' => $line->net()->rials,
                'vat' => $line->vat()->rials,
            ], $payload->lines),
        ];
    }
}
