<?php

declare(strict_types=1);

namespace Modules\Sync\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class AdminSyncController
{
    public function index(Request $request): array
    {
        $runs = DB::table('sync_runs')->latest('id')->limit(min($request->integer('limit', 25), 100))->get();

        return [
            'data' => $runs->map(fn ($run) => [
                'id' => $run->id,
                'kind' => $run->kind,
                'source' => $run->source,
                'status' => $run->status,
                'imported' => $run->imported_count,
                'failed' => $run->failed_count,
                'started_at' => $run->started_at,
                'finished_at' => $run->finished_at,
            ])->all(),
        ];
    }

    public function errors(int $run): array
    {
        return [
            'data' => DB::table('sync_errors')
                ->where('sync_run_id', $run)
                ->orderBy('id')
                ->get()
                ->map(fn ($e) => ['reference' => $e->reference, 'message' => $e->message, 'at' => $e->created_at])
                ->all(),
        ];
    }
}
