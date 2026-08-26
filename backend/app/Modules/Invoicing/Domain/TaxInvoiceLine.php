<?php

declare(strict_types=1);

namespace Modules\Invoicing\Domain;

use InvalidArgumentException;
use Modules\Shared\Domain\Money;

final readonly class TaxInvoiceLine
{
    public function __construct(
        public string $taxCode,
        public string $description,
        public int $quantity,
        public string $unit,
        public Money $unitPrice,
        public Money $discount,
        public float $vatPercent,
    ) {
        if (trim($taxCode) === '') {
            throw new InvalidArgumentException('شناسهٔ کالا/خدمت برای صورتحساب الکترونیکی اجباری است.');
        }
    }

    public function net(): Money
    {
        return $this->unitPrice->times($this->quantity)->minus($this->discount);
    }

    public function vat(): Money
    {
        return $this->net()->percentOf($this->vatPercent);
    }

    public function gross(): Money
    {
        return $this->net()->plus($this->vat());
    }
}
