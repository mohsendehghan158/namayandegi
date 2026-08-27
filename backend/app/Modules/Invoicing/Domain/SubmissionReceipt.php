<?php

declare(strict_types=1);

namespace Modules\Invoicing\Domain;

use DateTimeImmutable;

final readonly class SubmissionReceipt
{
    public function __construct(
        public string $referenceId,
        public SubmissionStatus $status,
        public DateTimeImmutable $at,
        public ?string $message = null,
    ) {}
}
