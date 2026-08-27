<?php

declare(strict_types=1);

namespace Modules\Quota\Domain;

/** رفتار پس از اتمام سهمیه — تصمیمی که برای هر تخصیص جداگانه گرفته می‌شود. */
enum ExhaustionBehaviour: string
{
    case Block = 'block';
    case RequireApproval = 'require_approval';
    case Allow = 'allow';

    public function label(): string
    {
        return match ($this) {
            self::Block => 'مسدود',
            self::RequireApproval => 'نیازمند تأیید کارشناس',
            self::Allow => 'آزاد',
        };
    }
}
