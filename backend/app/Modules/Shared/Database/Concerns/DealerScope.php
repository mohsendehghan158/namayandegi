<?php

declare(strict_types=1);

namespace Modules\Shared\Database\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Modules\Shared\Support\DealerContext;

/**
 * دامنهٔ دید. وقتی کاربر یک نمایندگی است، هر پرس‌وجو روی مدل‌های
 * نماینده‌دار به همان نمایندگی محدود می‌شود — بدون where دستی در کنترلر.
 */
final class DealerScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $context = app(DealerContext::class);

        if (! $context->isDealer()) {
            return;
        }

        $builder->where(
            $model->qualifyColumn($model->dealerForeignKey()),
            $context->dealer()->value,
        );
    }
}
