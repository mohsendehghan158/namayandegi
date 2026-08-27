<?php

declare(strict_types=1);

namespace Modules\Shared\Database\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Support\DealerContext;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * @method static Builder withoutDealerScope()
 */
trait BelongsToDealer
{
    public static function bootBelongsToDealer(): void
    {
        static::addGlobalScope(new DealerScope);

        // نماینده در لحظهٔ ساخت از زمینه گرفته می‌شود، نه از ورودی کاربر.
        static::creating(function ($model): void {
            $context = app(DealerContext::class);

            if ($context->isDealer() && $model->getAttribute($model->dealerForeignKey()) === null) {
                $model->setAttribute($model->dealerForeignKey(), $context->dealer()->value);
            }
        });
    }

    public function dealerForeignKey(): string
    {
        return 'dealer_id';
    }

    public function dealerId(): DealerId
    {
        return DealerId::from((int) $this->getAttribute($this->dealerForeignKey()));
    }

    public function scopeWithoutDealerScope(Builder $query): Builder
    {
        return $query->withoutGlobalScope(DealerScope::class);
    }

    /**
     * اتصال مدل به مسیر، عمداً بدون global scope انجام می‌شود و سپس مالکیت
     * بررسی می‌شود: نتیجه ۴۰۳ است، نه ۴۰۴. تفاوتش این است که یک شناسهٔ متعلق
     * به نمایندگی دیگر «پیدا نشد» نیست — «اجازه نداری» است، و در ممیزی هم
     * همین‌طور دیده می‌شود.
     */
    public function resolveRouteBinding($value, $field = null)
    {
        $model = static::withoutDealerScope()
            ->where($field ?? $this->getRouteKeyName(), $value)
            ->first();

        if ($model === null) {
            return null;
        }

        $context = app(DealerContext::class);

        if ($context->isDealer() && ! $model->dealerId()->equals($context->dealer())) {
            throw new AccessDeniedHttpException('این رکورد به نمایندگی شما تعلق ندارد.');
        }

        return $model;
    }
}
