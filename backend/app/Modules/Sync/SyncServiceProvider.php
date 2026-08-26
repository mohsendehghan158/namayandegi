<?php

declare(strict_types=1);

namespace Modules\Sync;

use Modules\Shared\Support\ModuleServiceProvider;
use Modules\Sync\Application\Ports\CatalogWriter;
use Modules\Sync\Application\Ports\ErpGateway;
use Modules\Sync\Application\Ports\SyncJournal;
use Modules\Sync\Console\SyncCatalog;
use Modules\Sync\Infrastructure\EloquentCatalogWriter;
use Modules\Sync\Infrastructure\EloquentSyncJournal;
use Modules\Sync\Infrastructure\FakeErpGateway;
use Modules\Sync\Infrastructure\SepidarGateway;

final class SyncServiceProvider extends ModuleServiceProvider
{
    protected function bindings(): void
    {
        $this->app->bind(CatalogWriter::class, EloquentCatalogWriter::class);
        $this->app->bind(SyncJournal::class, EloquentSyncJournal::class);

        $this->app->singleton(ErpGateway::class, function ($app) {
            $config = $app['config']->get('erp');

            return $config['enabled']
                ? new SepidarGateway($config['base_url'], $config['token'], $config['timeout'])
                : new FakeErpGateway;
        });
    }

    protected function subscribe(): void
    {
        if ($this->app->runningInConsole()) {
            $this->commands([SyncCatalog::class]);
        }
    }
}
