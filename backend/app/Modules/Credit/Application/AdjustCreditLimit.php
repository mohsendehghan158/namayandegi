<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

final class AdjustCreditLimit
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(DealerId $dealer, Money $limit, Reason $reason, UserId $actor): void
    {
        $this->accounts->setLimit($dealer, $limit, $reason, $actor);
    }
}
