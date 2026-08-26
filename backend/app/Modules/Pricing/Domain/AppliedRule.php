<?php

declare(strict_types=1);

namespace Modules\Pricing\Domain;

use JsonSerializable;
use Modules\Shared\Domain\Money;

final readonly class AppliedRule implements JsonSerializable
{
    public function __construct(
        public string $code,
        public string $label,
        public Money $before,
        public Money $after,
    ) {}

    /** منفی یعنی تخفیف. */
    public function delta(): Money
    {
        return $this->after->minus($this->before);
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return [
            'code' => $this->code,
            'label' => $this->label,
            'before' => $this->before->rials,
            'after' => $this->after->rials,
            'delta' => $this->delta()->rials,
        ];
    }
}
