<?php

declare(strict_types=1);

namespace Modules\Invoicing\Domain;

use DateTimeImmutable;
use InvalidArgumentException;
use Modules\Shared\Domain\Money;

/**
 * محتوای صورتحساب، مستقل از اینکه به کدام سامانه فرستاده می‌شود.
 *
 * uid همان کلیدی است که ارسال دوباره را بی‌اثر می‌کند؛ قرارداد آداپتورها
 * دقیقاً روی همین یک چیز تست می‌شود.
 */
final readonly class TaxInvoicePayload
{
    /** @param list<TaxInvoiceLine> $lines */
    public function __construct(
        public string $uid,
        public string $invoiceNumber,
        public DateTimeImmutable $issuedAt,
        public string $buyerNationalId,
        public string $buyerEconomicCode,
        public string $buyerName,
        public array $lines,
    ) {
        if (trim($uid) === '') {
            throw new InvalidArgumentException('شناسهٔ یکتای صورتحساب خالی است.');
        }

        if ($lines === []) {
            throw new InvalidArgumentException('صورتحساب بدون ردیف قابل ارسال نیست.');
        }
    }

    public function net(): Money
    {
        return Money::sum(...array_map(fn (TaxInvoiceLine $l) => $l->net(), $this->lines));
    }

    public function vat(): Money
    {
        return Money::sum(...array_map(fn (TaxInvoiceLine $l) => $l->vat(), $this->lines));
    }

    public function gross(): Money
    {
        return Money::sum(...array_map(fn (TaxInvoiceLine $l) => $l->gross(), $this->lines));
    }
}
