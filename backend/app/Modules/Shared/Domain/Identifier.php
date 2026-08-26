<?php

declare(strict_types=1);

namespace Modules\Shared\Domain;

use InvalidArgumentException;
use JsonSerializable;
use Stringable;

/**
 * پایهٔ شناسه‌های دامنه. هدفش این است که DealerId و OrderId هرگز
 * جای هم قابل استفاده نباشند — چیزی که int لخت نمی‌دهد.
 */
abstract readonly class Identifier implements JsonSerializable, Stringable
{
    final public function __construct(public int $value)
    {
        if ($value < 1) {
            throw new InvalidArgumentException(static::class.' باید عدد مثبت باشد.');
        }
    }

    public static function from(int $value): static
    {
        return new static($value);
    }

    public function equals(self $other): bool
    {
        return static::class === $other::class && $this->value === $other->value;
    }

    public function jsonSerialize(): int
    {
        return $this->value;
    }

    public function __toString(): string
    {
        return (string) $this->value;
    }
}
