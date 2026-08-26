<?php

declare(strict_types=1);

namespace Modules\Audit\Contracts;

use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

/**
 * ثبت اقدام حساس. فقط نوشتنی — این ماژول هیچ متد به‌روزرسانی یا حذفی
 * منتشر نمی‌کند و جدولش هم ستون updated_at ندارد.
 */
interface AuditTrail
{
    /** @param array<string, mixed> $meta */
    public function record(
        string $action,
        string $subjectType,
        string $subjectId,
        ?UserId $actor = null,
        ?Reason $reason = null,
        array $meta = [],
    ): void;
}
