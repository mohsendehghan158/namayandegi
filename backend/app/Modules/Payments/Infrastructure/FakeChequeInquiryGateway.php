<?php

declare(strict_types=1);

namespace Modules\Payments\Infrastructure;

use DateTimeImmutable;
use Modules\Payments\Application\Ports\ChequeInquiryGateway;
use Modules\Payments\Application\Ports\InquiryUnavailable;
use Modules\Payments\Domain\ChequeInquiry;
use Modules\Shared\Domain\Money;

/** بدل صیاد: پاسخ قطعی بر مبنای خودِ شناسه، تا تست‌ها تکرارپذیر بمانند. */
final class FakeChequeInquiryGateway implements ChequeInquiryGateway
{
    /** @var array<string, ChequeInquiry> */
    private array $seeded = [];

    public function inquire(string $sayadId): ChequeInquiry
    {
        if (isset($this->seeded[$sayadId])) {
            return $this->seeded[$sayadId];
        }

        if (strlen($sayadId) !== 16 || ! ctype_digit($sayadId)) {
            throw new InquiryUnavailable('شناسهٔ صیاد باید ۱۶ رقم باشد.');
        }

        return new ChequeInquiry(
            sayadId: $sayadId,
            amount: Money::rials(((int) substr($sayadId, -6)) * 1000),
            dueAt: new DateTimeImmutable('+30 days'),
            drawerName: 'صادرکنندهٔ آزمایشی',
            bankName: 'بانک آزمایشی',
            // یک رقم مشخص، حالت «چک برگشتی» را قابل تست می‌کند.
            blocked: str_starts_with($sayadId, '9'),
        );
    }

    public function seed(ChequeInquiry $inquiry): void
    {
        $this->seeded[$inquiry->sayadId] = $inquiry;
    }
}
