<?php

declare(strict_types=1);

namespace Modules\Pricing\Contracts;

use Modules\Shared\Domain\ProductId;
use RuntimeException;

final class PriceUnavailable extends RuntimeException
{
    public function __construct(public readonly ProductId $product)
    {
        parent::__construct("برای کالای {$product->value} قیمت فعالی در لیست قیمت وجود ندارد.");
    }
}
