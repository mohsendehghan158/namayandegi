<?php

declare(strict_types=1);

namespace Modules\Quoting\Application\Ports;

use Modules\Quoting\Application\QuoteLineCost;
use Modules\Shared\Domain\QuoteId;

interface QuoteCosts
{
    /** @return array<int, QuoteLineCost> کلید: شناسهٔ ردیف استعلام */
    public function linesOf(QuoteId $quote): array;
}
