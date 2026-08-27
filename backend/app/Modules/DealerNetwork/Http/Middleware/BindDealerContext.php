<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;
use Modules\Shared\Support\DealerContext;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * زمینهٔ نمایندگی از کاربر احراز هویت‌شده می‌آید — هرگز از ورودی درخواست.
 *
 * این تنها نقطه‌ای است که تصمیم می‌گیرد کاربر «کدام نمایندگی» را می‌بیند؛
 * از اینجا به بعد DealerScope کار خودش را می‌کند.
 */
final class BindDealerContext
{
    public function __construct(private readonly DealerContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User || $user->isStaff() || $user->dealerId() === null) {
            throw new AccessDeniedHttpException('این بخش مخصوص کاربران نمایندگی است.');
        }

        if (! $user->getAttribute('active')) {
            throw new AccessDeniedHttpException('حساب کاربری شما غیرفعال است.');
        }

        $this->context->actAsDealer($user->dealerId());

        return $next($request);
    }
}
