<?php

declare(strict_types=1);

namespace Modules\Shared\Support;

/**
 * سه سطح API. نسخه از روز اول در مسیر است، حتی وقتی فقط یک نسخه داریم.
 */
enum ApiSurface: string
{
    case Public = 'public';
    case Portal = 'portal';
    case Admin = 'admin';

    public function prefix(): string
    {
        return match ($this) {
            self::Public => 'api/v1',
            self::Portal => 'api/v1/portal',
            self::Admin => 'api/v1/admin',
        };
    }

    public function routeNamePrefix(): string
    {
        return match ($this) {
            self::Public => 'api.v1.',
            self::Portal => 'api.v1.portal.',
            self::Admin => 'api.v1.admin.',
        };
    }

    /** @return list<string> */
    public function middleware(): array
    {
        return match ($this) {
            self::Public => ['api'],
            self::Portal => ['api', 'auth:sanctum', 'dealer.context'],
            self::Admin => ['api', 'auth:sanctum', 'staff'],
        };
    }
}
