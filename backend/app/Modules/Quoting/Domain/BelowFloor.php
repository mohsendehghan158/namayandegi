<?php

declare(strict_types=1);

namespace Modules\Quoting\Domain;

use DomainException;
use Modules\Shared\Domain\Money;

final class BelowFloor extends DomainException
{
    public function __construct(
        public readonly int $productId,
        public readonly Money $floor,
        public readonly Money $offered,
    ) {
        parent::__construct(
            "قیمت پیشنهادی برای کالای {$productId} زیر کف مجاز است: کف {$floor->rials} ریال، پیشنهاد {$offered->rials} ریال."
        );
    }
}
