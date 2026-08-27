<?php

declare(strict_types=1);

namespace Modules\Sync\Application\Ports;

interface SyncJournal
{
    public function start(string $kind, string $source): int;

    public function recordError(int $runId, string $reference, string $message): void;

    public function finish(int $runId, int $imported, int $failed): void;
}
