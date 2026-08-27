<?php

declare(strict_types=1);

namespace Modules\Shared\Domain;

use InvalidArgumentException;
use JsonSerializable;

/**
 * مبلغ ریالی. ریال واحد فرعی ندارد، پس یک عدد صحیح کافی است.
 *
 * تنها جایی در کل سیستم که گِردکردن اتفاق می‌افتد lessPercent() و percentOf() است.
 * هر جای دیگری که درصد گرفته شود، جمع سبد با جمع ردیف‌ها یکی درنمی‌آید.
 */
final readonly class Money implements JsonSerializable
{
    private function __construct(public int $rials) {}

    public static function rials(int $r): self
    {
        return new self($r);
    }

    public static function zero(): self
    {
        return new self(0);
    }

    /** جمع فهرستی از مبالغ، بدون گِردکردن میانی. */
    public static function sum(Money ...$amounts): self
    {
        $total = 0;

        foreach ($amounts as $amount) {
            $total += $amount->rials;
        }

        return new self($total);
    }

    public function lessPercent(float $percent): self
    {
        self::guardPercent($percent);

        return new self((int) round($this->rials * (1 - $percent / 100)));
    }

    public function percentOf(float $percent): self
    {
        self::guardPercent($percent);

        return new self((int) round($this->rials * $percent / 100));
    }

    public function plus(self $o): self
    {
        return new self($this->rials + $o->rials);
    }

    public function minus(self $o): self
    {
        return new self($this->rials - $o->rials);
    }

    public function times(int $n): self
    {
        return new self($this->rials * $n);
    }

    public function negated(): self
    {
        return new self(-$this->rials);
    }

    public function exceeds(self $o): bool
    {
        return $this->rials > $o->rials;
    }

    public function isNegative(): bool
    {
        return $this->rials < 0;
    }

    public function isZero(): bool
    {
        return $this->rials === 0;
    }

    public function equals(self $o): bool
    {
        return $this->rials === $o->rials;
    }

    public static function min(self $a, self $b): self
    {
        return $a->rials <= $b->rials ? $a : $b;
    }

    public static function max(self $a, self $b): self
    {
        return $a->rials >= $b->rials ? $a : $b;
    }

    /** هرگز مقدار منفی به بیرون نشت ندهد؛ برای «کسری» و «مانده» لازم است. */
    public function clampedToZero(): self
    {
        return $this->rials < 0 ? self::zero() : $this;
    }

    public function jsonSerialize(): int
    {
        return $this->rials;
    }

    private static function guardPercent(float $percent): void
    {
        if ($percent < 0.0 || $percent > 100.0) {
            throw new InvalidArgumentException("درصد باید بین ۰ و ۱۰۰ باشد، {$percent} داده شد.");
        }
    }
}
