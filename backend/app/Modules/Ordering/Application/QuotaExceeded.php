<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use DomainException;

final class QuotaExceeded extends DomainException
{
    public function __construct(
        public readonly string $sku,
        public readonly int $remaining,
        public readonly int $shortfall,
    ) {
        parent::__construct("سهمیهٔ کالای {$sku} کافی نیست؛ باقی‌مانده {$remaining} و کسری {$shortfall} عدد است.");
    }
}
