<?php

declare(strict_types=1);

namespace Modules\Credit\Events;

use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

final readonly class CreditBlockReleased
{
    public function __construct(
        public DealerId $dealer,
        public Reason $reason,
        public UserId $actor,
    ) {}
}
