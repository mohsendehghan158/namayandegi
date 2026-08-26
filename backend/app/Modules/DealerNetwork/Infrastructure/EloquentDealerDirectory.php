<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Infrastructure;

use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\DealerNetwork\Contracts\DealerProfile;
use Modules\DealerNetwork\Contracts\UnknownDealer;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\Shared\Domain\DealerId;

final class EloquentDealerDirectory implements DealerDirectory
{
    /** @var array<int, DealerProfile> */
    private array $cache = [];

    public function profile(DealerId $dealer): DealerProfile
    {
        return $this->cache[$dealer->value] ??= $this->load($dealer);
    }

    public function tierFor(DealerId $dealer): string
    {
        return $this->profile($dealer)->tier;
    }

    public function exists(DealerId $dealer): bool
    {
        return Dealer::query()->whereKey($dealer->value)->exists();
    }

    private function load(DealerId $dealer): DealerProfile
    {
        $row = Dealer::query()->find($dealer->value) ?? throw new UnknownDealer($dealer);

        return new DealerProfile(
            id: $dealer,
            code: $row->code,
            name: $row->name,
            tier: $row->tier,
            status: $row->status,
            salesRep: $row->sales_rep,
        );
    }
}
