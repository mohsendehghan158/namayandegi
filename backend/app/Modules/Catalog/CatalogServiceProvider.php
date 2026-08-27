<?php

declare(strict_types=1);

namespace Modules\Catalog;

use Modules\Catalog\Contracts\ProductDirectory;
use Modules\Catalog\Infrastructure\EloquentProductDirectory;
use Modules\Shared\Support\ModuleServiceProvider;

final class CatalogServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->scoped(ProductDirectory::class, EloquentProductDirectory::class);
    }
}
