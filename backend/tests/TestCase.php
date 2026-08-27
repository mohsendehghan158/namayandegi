<?php

declare(strict_types=1);

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\DealerNetwork\Contracts\Role;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;
use Modules\Shared\Domain\Money;

abstract class TestCase extends BaseTestCase
{
    protected function dealerWithCredit(int $limitRials = 250_000_000, string $tier = 'silver'): Dealer
    {
        $dealer = Dealer::factory()->tier($tier)->create();

        app(CreditAccounts::class)->ensureAccount($dealer->id(), Money::rials($limitRials));

        return $dealer;
    }

    protected function dealerUser(Dealer $dealer, Role $role = Role::DealerBuyer): User
    {
        return User::factory()->forDealer($dealer, $role)->create();
    }

    protected function staffUser(Role $role = Role::Admin): User
    {
        return User::factory()->staff($role)->create();
    }
}
