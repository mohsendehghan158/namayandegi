<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

/** درخواست نمایندگی — کارتابل چهارمرحله‌ای پنل شرکت. */
final class DealerApplication extends Model
{
    protected $table = 'dealer_applications';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['documents' => 'array'];
    }
}
