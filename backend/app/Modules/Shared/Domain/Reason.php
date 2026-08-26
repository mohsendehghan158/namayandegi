<?php

declare(strict_types=1);

namespace Modules\Shared\Domain;

use InvalidArgumentException;
use Stringable;

/**
 * دلیل یک اقدام حساس.
 *
 * وجود این نوع برای این است که «ثبت دلیل» به‌جای یک قرارداد شفاهی،
 * پارامتر اجباری امضای تابع باشد. فراموش‌کردنش خطای زمان تحلیل ایستا است،
 * نه یک ستون خالی در گزارش ممیزی که سه ماه بعد کشف می‌شود.
 */
final readonly class Reason implements Stringable
{
    public const int MIN_LENGTH = 10;

    public string $text;

    public function __construct(string $text)
    {
        $trimmed = trim($text);

        if (mb_strlen($trimmed) < self::MIN_LENGTH) {
            throw new InvalidArgumentException('دلیل باید دست‌کم ۱۰ نویسه باشد.');
        }

        $this->text = $trimmed;
    }

    public function __toString(): string
    {
        return $this->text;
    }
}
