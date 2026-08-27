<?php

declare(strict_types=1);

namespace Modules\Ordering;

use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Application\PublishedOrderPlacement;
use Modules\Ordering\Contracts\OrderPlacement;
use Modules\Ordering\Contracts\OrderReader;
use Modules\Ordering\Infrastructure\EloquentOrderReader;
use Modules\Ordering\Infrastructure\EloquentOrders;
use Modules\Shared\Support\ModuleServiceProvider;

final class OrderingServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(Orders::class, EloquentOrders::class);
        $this->app->bind(OrderReader::class, EloquentOrderReader::class);
        $this->app->bind(OrderPlacement::class, PublishedOrderPlacement::class);
    }
}
