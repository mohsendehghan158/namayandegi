<?php

declare(strict_types=1);

namespace Modules\Audit;

use Illuminate\Support\Facades\Event;
use Modules\Audit\Contracts\AuditTrail;
use Modules\Audit\Infrastructure\EloquentAuditTrail;
use Modules\Audit\Listeners\RecordSensitiveActions;
use Modules\Credit\Events\CreditBlocked;
use Modules\Credit\Events\CreditBlockReleased;
use Modules\Ordering\Events\OrderCancelled;
use Modules\Ordering\Events\OrderStatusChanged;
use Modules\Shared\Support\ModuleServiceProvider;

final class AuditServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(AuditTrail::class, EloquentAuditTrail::class);
    }

    protected function subscribe(): void
    {
        Event::listen(CreditBlockReleased::class, [RecordSensitiveActions::class, 'handleCreditBlockReleased']);
        Event::listen(CreditBlocked::class, [RecordSensitiveActions::class, 'handleCreditBlocked']);
        Event::listen(OrderCancelled::class, [RecordSensitiveActions::class, 'handleOrderCancelled']);
        Event::listen(OrderStatusChanged::class, [RecordSensitiveActions::class, 'handleOrderStatusChanged']);
    }
}
