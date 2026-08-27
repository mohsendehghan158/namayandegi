<?php

declare(strict_types=1);

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Modules\DealerNetwork\Http\Middleware\BindDealerContext;
use Modules\DealerNetwork\Http\Middleware\EnsureStaff;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // پرتال و پنل هر دو با کوکی احراز هویت می‌شوند؛ توکن شخصی فقط
        // برای یکپارچگی‌های ماشینی است.
        $middleware->statefulApi();

        // زمینهٔ نمایندگی باید پیش از اتصال مدل به مسیر تنظیم شده باشد،
        // وگرنه resolveRouteBinding نمی‌داند کاربر کدام نمایندگی است و
        // رکورد نمایندگی دیگر با ۲۰۰ برمی‌گردد. تست PortalDealerScopeTest
        // دقیقاً همین را گرفت.
        $middleware->prependToPriorityList(SubstituteBindings::class, BindDealerContext::class);
        $middleware->prependToPriorityList(SubstituteBindings::class, EnsureStaff::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
