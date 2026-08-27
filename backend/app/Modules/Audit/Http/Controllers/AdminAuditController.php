<?php

declare(strict_types=1);

namespace Modules\Audit\Http\Controllers;

use Illuminate\Http\Request;
use Modules\Audit\Infrastructure\Eloquent\AuditLogModel;

final class AdminAuditController
{
    public function index(Request $request): array
    {
        $logs = AuditLogModel::query()
            ->when($request->string('action')->toString(), fn ($q, $a) => $q->where('action', $a))
            ->when($request->string('subject_type')->toString(), fn ($q, $t) => $q->where('subject_type', $t))
            ->when($request->string('subject_id')->toString(), fn ($q, $i) => $q->where('subject_id', $i))
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 50), 200));

        return [
            'data' => $logs->getCollection()->map(fn (AuditLogModel $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'subject' => $log->subject_type.'#'.$log->subject_id,
                'actor_user_id' => $log->actor_user_id,
                'reason' => $log->reason,
                'meta' => $log->meta,
                'at' => $log->created_at?->toIso8601String(),
            ])->all(),
            'meta' => ['total' => $logs->total(), 'current_page' => $logs->currentPage()],
        ];
    }
}
