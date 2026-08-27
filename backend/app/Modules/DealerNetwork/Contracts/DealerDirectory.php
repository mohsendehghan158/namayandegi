<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Contracts;

use Modules\Shared\Domain\DealerId;

interface DealerDirectory
{
    /** @throws UnknownDealer */
    public function profile(DealerId $dealer): DealerProfile;

    /** @throws UnknownDealer */
    public function tierFor(DealerId $dealer): string;

    public function exists(DealerId $dealer): bool;
}
