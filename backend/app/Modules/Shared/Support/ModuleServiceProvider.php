<?php

declare(strict_types=1);

namespace Modules\Shared\Support;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use ReflectionClass;

/**
 * پایهٔ ماژول‌ها. هر ماژول مسیرها، مهاجرت‌ها و اتصال‌های خودش را دارد؛
 * ریشهٔ پروژه چیزی دربارهٔ درون ماژول نمی‌داند.
 */
abstract class ModuleServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->bindings();
    }

    public function boot(): void
    {
        $base = $this->modulePath();

        if (is_dir($base.'/Database/migrations')) {
            $this->loadMigrationsFrom($base.'/Database/migrations');
        }

        $this->registerRoutes($base);
        $this->subscribe();
    }

    /** اتصال پورت‌ها به آداپتورها. */
    protected function bindings(): void {}

    /** گوش‌دادن به رویدادهای ماژول‌های دیگر. */
    protected function subscribe(): void {}

    final protected function modulePath(): string
    {
        return dirname((new ReflectionClass(static::class))->getFileName());
    }

    private function registerRoutes(string $base): void
    {
        foreach (ApiSurface::cases() as $surface) {
            $file = $base.'/Http/Routes/'.$surface->value.'.php';

            if (! is_file($file)) {
                continue;
            }

            Route::middleware($surface->middleware())
                ->prefix($surface->prefix())
                ->name($surface->routeNamePrefix())
                ->group($file);
        }
    }
}
