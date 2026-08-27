<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;
use Modules\Shared\Support\DealerContext;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

final class EnsureStaff
{
    public function __construct(private readonly DealerContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->isStaff() || ! $user->getAttribute('active')) {
            throw new AccessDeniedHttpException('این بخش مخصوص پرسنل شرکت است.');
        }

        $this->context->actAsStaff();

        return $next($request);
    }
}
