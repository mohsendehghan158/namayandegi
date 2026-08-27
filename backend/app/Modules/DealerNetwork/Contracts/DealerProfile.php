<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Contracts;

use Modules\Shared\Domain\DealerId;

final readonly class DealerProfile
{
    public function __construct(
        public DealerId $id,
        public string $code,
        public string $name,
        public string $tier,
        public string $status,
        public ?string $salesRep = null,
    ) {}

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
