<?php

declare(strict_types=1);

namespace Modules\Payments\Infrastructure;

use DateTimeImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Modules\Payments\Application\Ports\ChequeInquiryGateway;
use Modules\Payments\Application\Ports\InquiryUnavailable;
use Modules\Payments\Domain\ChequeInquiry;
use Modules\Shared\Domain\Money;

final class SayadGateway implements ChequeInquiryGateway
{
    public function __construct(
        private readonly string $baseUrl,
        private readonly string $token,
        private readonly int $timeoutSeconds = 15,
    ) {}

    public function inquire(string $sayadId): ChequeInquiry
    {
        try {
            $response = Http::baseUrl($this->baseUrl)
                ->timeout($this->timeoutSeconds)
                ->withToken($this->token)
                ->get('/cheque/inquiry', ['sayadId' => $sayadId]);
        } catch (ConnectionException $e) {
            throw new InquiryUnavailable('اتصال به سامانه صیاد برقرار نشد.', previous: $e);
        }

        if (! $response->successful()) {
            throw new InquiryUnavailable("سامانه صیاد پاسخ {$response->status()} داد.");
        }

        return new ChequeInquiry(
            sayadId: $sayadId,
            amount: Money::rials((int) $response->json('amount')),
            dueAt: new DateTimeImmutable((string) $response->json('dueDate')),
            drawerName: (string) $response->json('drawerName'),
            bankName: (string) $response->json('bankName'),
            blocked: (bool) $response->json('blocked', false),
        );
    }
}
