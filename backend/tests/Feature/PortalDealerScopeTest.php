<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Route;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceModel;
use Modules\Notification\Infrastructure\Eloquent\NotificationDeliveryModel;
use Modules\Ordering\Infrastructure\Eloquent\Order;
use Modules\Payments\Infrastructure\Eloquent\ChequeModel;
use Modules\Quoting\Infrastructure\Eloquent\QuoteModel;
use Modules\Shared\Database\Concerns\BelongsToDealer;
use PHPUnit\Framework\Attributes\Test;
use ReflectionClass;
use ReflectionMethod;
use ReflectionNamedType;
use Tests\TestCase;

/**
 * نشت داده بین نمایندگان بدترین باگ ممکن در این دامنه است و با تست موردی
 * پیدا نمی‌شود. این تست روی *تمام* مسیرهای پرتال حلقه می‌زند.
 *
 * افزودن یک مسیر جدید که مدل نماینده‌دار می‌گیرد، خودکار وارد این حلقه
 * می‌شود؛ و اگر برای مدلش fixture نساخته باشیم، تست با پیام صریح می‌شکند
 * نه اینکه بی‌سروصدا از رویش رد شود.
 */
final class PortalDealerScopeTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function every_portal_route_refuses_another_dealers_record(): void
    {
        $mine = $this->dealerWithCredit();
        $theirs = $this->dealerWithCredit();

        $fixtures = $this->fixturesFor($theirs);
        $user = $this->dealerUser($mine);

        $checked = [];

        foreach ($this->portalRoutes() as $route) {
            $bindings = $this->scopedBindings($route);

            if ($bindings === []) {
                continue;
            }

            $uri = $route->uri();

            foreach ($bindings as $parameter => $modelClass) {
                $this->assertArrayHasKey(
                    $modelClass,
                    $fixtures,
                    "مسیر {$uri} مدل نماینده‌دار {$modelClass} می‌گیرد ولی این تست برایش نمونه‌ای نساخته است."
                );

                $uri = str_replace('{'.$parameter.'}', (string) $fixtures[$modelClass], $uri);
            }

            foreach ($route->methods() as $method) {
                if (in_array($method, ['HEAD', 'OPTIONS'], true)) {
                    continue;
                }

                $response = $this->actingAs($user)->json($method, '/'.$uri, $this->bodyFor($uri));

                $this->assertSame(
                    403,
                    $response->getStatusCode(),
                    "{$method} /{$uri} باید ۴۰۳ بدهد، ولی {$response->getStatusCode()} داد.",
                );
            }

            $checked[] = $uri;
        }

        $this->assertNotEmpty($checked, 'هیچ مسیر نماینده‌داری بررسی نشد؛ حلقه شکسته است.');
    }

    #[Test]
    public function list_endpoints_only_ever_return_the_callers_own_rows(): void
    {
        $mine = $this->dealerWithCredit();
        $theirs = $this->dealerWithCredit();

        Order::factory()->forDealer($mine->id)->count(2)->create();
        Order::factory()->forDealer($theirs->id)->count(3)->create();
        InvoiceModel::factory()->forDealer($theirs->id)->count(4)->create();

        $user = $this->dealerUser($mine);

        $orders = $this->actingAs($user)->getJson('/api/v1/portal/orders')->assertOk()->json('data');
        $this->assertCount(2, $orders);

        $invoices = $this->actingAs($user)->getJson('/api/v1/portal/invoices')->assertOk()->json('data');
        $this->assertCount(0, $invoices, 'فاکتورهای نمایندگی دیگر نباید دیده شوند.');
    }

    #[Test]
    public function a_staff_user_cannot_walk_in_through_the_portal(): void
    {
        $this->actingAs($this->staffUser())
            ->getJson('/api/v1/portal/orders')
            ->assertForbidden();
    }

    #[Test]
    public function a_dealer_user_cannot_walk_in_through_the_admin_panel(): void
    {
        $this->actingAs($this->dealerUser($this->dealerWithCredit()))
            ->getJson('/api/v1/admin/orders')
            ->assertForbidden();
    }

    /** @return array<class-string, string|int> کلاس مدل ← کلید مسیر یک رکورد متعلق به نمایندگی دیگر */
    private function fixturesFor(Dealer $theirs): array
    {
        return [
            Order::class => Order::factory()->forDealer($theirs->id)->create()->number,
            InvoiceModel::class => InvoiceModel::factory()->forDealer($theirs->id)->create()->number,
            QuoteModel::class => QuoteModel::factory()->forDealer($theirs->id)->create()->number,
            ChequeModel::class => ChequeModel::factory()->forDealer($theirs->id)->create()->sayad_id,
            NotificationDeliveryModel::class => NotificationDeliveryModel::factory()->forDealer($theirs->id)->create()->id,
        ];
    }

    /** @return list<RoutingRoute> */
    private function portalRoutes(): array
    {
        return array_values(array_filter(
            Route::getRoutes()->getRoutes(),
            fn (RoutingRoute $route) => str_starts_with($route->uri(), 'api/v1/portal/'),
        ));
    }

    /** @return array<string, class-string> نام پارامتر ← کلاس مدل نماینده‌دار */
    private function scopedBindings(RoutingRoute $route): array
    {
        $action = $route->getAction('uses');

        if (! is_string($action) || ! str_contains($action, '@')) {
            return [];
        }

        [$controller, $method] = explode('@', $action);

        $bindings = [];

        foreach ((new ReflectionMethod($controller, $method))->getParameters() as $parameter) {
            $type = $parameter->getType();

            if (! $type instanceof ReflectionNamedType || $type->isBuiltin()) {
                continue;
            }

            $class = $type->getName();

            if (! is_subclass_of($class, Model::class)) {
                continue;
            }

            if (! in_array(BelongsToDealer::class, $this->traitsOf($class), true)) {
                continue;
            }

            $bindings[$parameter->getName()] = $class;
        }

        return $bindings;
    }

    /** @return list<class-string> */
    private function traitsOf(string $class): array
    {
        $traits = [];

        for ($reflection = new ReflectionClass($class); $reflection !== false; $reflection = $reflection->getParentClass()) {
            $traits = [...$traits, ...array_keys($reflection->getTraits())];
        }

        return $traits;
    }

    /** @return array<string, mixed> */
    private function bodyFor(string $uri): array
    {
        // مسیرهایی که ورودی اجباری دارند نباید به‌خاطر ۴۲۲ از حلقه در بروند.
        return match (true) {
            str_ends_with($uri, '/cancel') => ['reason' => 'دلیلی که فقط برای عبور از اعتبارسنجی نوشته شده است.'],
            str_ends_with($uri, '/respond') => ['decision' => 'reject'],
            default => [],
        };
    }
}
