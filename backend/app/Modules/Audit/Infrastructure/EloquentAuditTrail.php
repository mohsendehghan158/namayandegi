<?php

declare(strict_types=1);

namespace Modules\Audit\Infrastructure;

use Illuminate\Support\Facades\Request;
use Modules\Audit\Contracts\AuditTrail;
use Modules\Audit\Infrastructure\Eloquent\AuditLogModel;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

final class EloquentAuditTrail implements AuditTrail
{
    public function record(
        string $action,
        string $subjectType,
        string $subjectId,
        ?UserId $actor = null,
        ?Reason $reason = null,
        array $meta = [],
    ): void {
        AuditLogModel::query()->create([
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'actor_user_id' => $actor?->value,
            'reason' => $reason?->text,
            'meta' => $meta,
            'ip_address' => Request::ip(),
        ]);
    }
}
