<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Contracts;

use Modules\Shared\Domain\DealerId;
use RuntimeException;

final class UnknownDealer extends RuntimeException
{
    public function __construct(DealerId $dealer)
    {
        parent::__construct("نمایندگی {$dealer->value} یافت نشد.");
    }
}
