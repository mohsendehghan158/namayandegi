<?php

declare(strict_types=1);

namespace Modules\Invoicing\Tests\Contract;

use DateTimeImmutable;
use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Domain\SubmissionStatus;
use Modules\Invoicing\Domain\TaxInvoiceLine;
use Modules\Invoicing\Domain\TaxInvoicePayload;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

/**
 * قرارداد مشترک همهٔ آداپتورهای صورتحساب الکترونیکی.
 *
 * روزی که از این سامانه به سامانهٔ دیگری مهاجرت شود، همین کلاس می‌گوید
 * آداپتور جدید کجا با قدیمی فرق دارد. بدون این لایه، آن مهاجرت یعنی
 * جستجوی کل کدبیس دنبال فراخوانی‌های پراکنده.
 */
abstract class TaxInvoiceGatewayContract extends TestCase
{
    abstract protected function gateway(): TaxInvoiceGateway;

    #[Test]
    public function resubmitting_the_same_uid_is_idempotent(): void
    {
        $payload = $this->payload(uid: 'A1B2C3D4');

        $first = $this->gateway()->submit($payload);
        $second = $this->gateway()->submit($payload);

        $this->assertSame($first->referenceId, $second->referenceId);
    }

    #[Test]
    public function different_invoices_get_different_references(): void
    {
        $gateway = $this->gateway();

        $this->assertNotSame(
            $gateway->submit($this->payload(uid: 'AAAA1111'))->referenceId,
            $gateway->submit($this->payload(uid: 'BBBB2222'))->referenceId,
        );
    }

    #[Test]
    public function a_submission_is_never_immediately_final(): void
    {
        // مودیان پاسخ نهایی را بلافاصله نمی‌دهد؛ آداپتوری که وانمود کند
        // داده، صف را به اشتباه می‌اندازد.
        $receipt = $this->gateway()->submit($this->payload(uid: 'CCCC3333'));

        $this->assertSame(SubmissionStatus::Submitted, $receipt->status);
        $this->assertFalse($receipt->status->isFinal());
    }

    #[Test]
    public function the_status_of_a_submitted_invoice_is_readable_by_reference(): void
    {
        $gateway = $this->gateway();
        $receipt = $gateway->submit($this->payload(uid: 'DDDD4444'));

        $this->assertInstanceOf(SubmissionStatus::class, $gateway->status($receipt->referenceId));
    }

    #[Test]
    public function an_unknown_reference_does_not_report_success(): void
    {
        $this->assertNotSame(
            SubmissionStatus::Accepted,
            $this->gateway()->status('این-شناسه-وجود-ندارد'),
        );
    }

    protected function payload(string $uid): TaxInvoicePayload
    {
        return new TaxInvoicePayload(
            uid: $uid,
            invoiceNumber: 'INV-202602-'.substr($uid, 0, 5),
            issuedAt: new DateTimeImmutable('2026-02-01'),
            buyerNationalId: '1234567890',
            buyerEconomicCode: '411111111111',
            buyerName: 'نمایندگی البرز',
            lines: [
                new TaxInvoiceLine(
                    taxCode: '2710123456789',
                    description: 'کالای نمونه',
                    quantity: 2,
                    unit: 'عدد',
                    unitPrice: Money::rials(1_000_000),
                    discount: Money::rials(50_000),
                    vatPercent: 10.0,
                ),
            ],
        );
    }
}
