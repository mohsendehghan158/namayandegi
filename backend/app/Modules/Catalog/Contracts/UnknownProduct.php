<?php

declare(strict_types=1);

namespace Modules\Catalog\Contracts;

use RuntimeException;

final class UnknownProduct extends RuntimeException
{
    public function __construct(string $identifier)
    {
        parent::__construct("کالای «{$identifier}» در کاتالوگ یافت نشد.");
    }
}
