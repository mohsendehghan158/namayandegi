<?php

declare(strict_types=1);

namespace Modules\Invoicing\Domain;

enum SubmissionStatus: string
{
    case Pending = 'pending';
    case Submitted = 'submitted';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    case Failed = 'failed';

    public function isFinal(): bool
    {
        return $this === self::Accepted || $this === self::Rejected;
    }

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'در صف ارسال',
            self::Submitted => 'ارسال شده، در انتظار پاسخ',
            self::Accepted => 'تأیید مودیان',
            self::Rejected => 'رد شده',
            self::Failed => 'خطای ارسال',
        };
    }
}
