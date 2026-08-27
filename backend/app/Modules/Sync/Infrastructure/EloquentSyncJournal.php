<?php

declare(strict_types=1);

namespace Modules\Sync\Infrastructure;

use Illuminate\Support\Facades\DB;
use Modules\Sync\Application\Ports\SyncJournal;

final class EloquentSyncJournal implements SyncJournal
{
    public function start(string $kind, string $source): int
    {
        return (int) DB::table('sync_runs')->insertGetId([
            'kind' => $kind,
            'source' => $source,
            'status' => 'running',
            'started_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function recordError(int $runId, string $reference, string $message): void
    {
        DB::table('sync_errors')->insert([
            'sync_run_id' => $runId,
            'reference' => $reference,
            'message' => $message,
            'created_at' => now(),
        ]);
    }

    public function finish(int $runId, int $imported, int $failed): void
    {
        DB::table('sync_runs')->where('id', $runId)->update([
            'status' => $failed === 0 ? 'succeeded' : 'partial',
            'imported_count' => $imported,
            'failed_count' => $failed,
            'finished_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
