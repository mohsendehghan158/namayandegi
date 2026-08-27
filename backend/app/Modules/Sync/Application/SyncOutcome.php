<?php

declare(strict_types=1);

namespace Modules\Sync\Application;

final readonly class SyncOutcome
{
    public function __construct(
        public int $runId,
        public int $imported,
        public int $failed,
    ) {}
}
