<?php

declare(strict_types=1);

namespace Modules\Ordering\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\Credit\Contracts\CreditService;
use Modules\Ordering\Events\OrderPlaced;
use Modules\Quota\Application\Ports\QuotaAllocations;
use Modules\Quota\Domain\QuotaPeriod;
use Modules\Shared\Domain\Money;
use PHPUnit\Framework\Attributes\Test;
use Tests\Concerns\SeedsPricing;
use Tests\TestCase;

final class PlaceOrderTest extends TestCase
{
    use RefreshDatabase, SeedsPricing;

    #[Test]
    public function a_dealer_places_an_order_and_credit_is_reserved(): void
    {
        $dealer = $this->dealerWithCredit(limitRials: 250_000_000, tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $response = $this->actingAs($this->dealerUser($dealer))
            ->withHeader('Idempotency-Key', 'order-001')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ])
            ->assertCreated();

        $total = 1_199_128 * 10;

        $response->assertJsonPath('data.total', $total);
        $response->assertJsonPath('data.credit_blocked', false);
        $response->assertJsonPath('data.status', 'finance_review');

        $snapshot = app(CreditService::class)->snapshot($dealer->id());

        $this->assertSame($total, $snapshot->reserved->rials);
        $this->assertSame(250_000_000 - $total, $snapshot->free->rials);

        $this->assertDatabaseHas('credit_ledger_entries', [
            'dealer_id' => $dealer->id,
            'kind' => 'reservation',
            'delta_rials' => -$total,
        ]);
    }

    #[Test]
    public function an_order_over_the_credit_limit_is_still_recorded_but_lands_in_the_credit_cartable(): void
    {
        // چیزی که ثبت نشود پیگیری هم نمی‌شود — سفارش باید در کارتابل بماند.
        $dealer = $this->dealerWithCredit(limitRials: 5_000_000, tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $this->actingAs($this->dealerUser($dealer))
            ->withHeader('Idempotency-Key', 'order-002')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ])
            ->assertCreated()
            ->assertJsonPath('data.credit_blocked', true)
            ->assertJsonPath('data.status', 'credit_review')
            ->assertJsonPath('data.credit_block_label', 'عبور از سقف اعتبار')
            ->assertJsonPath('data.shortfall', 1_199_128 * 10 - 5_000_000);

        $this->assertDatabaseHas('orders', [
            'dealer_id' => $dealer->id,
            'status' => 'credit_review',
            'credit_block_reason' => 'limit_exceeded',
        ]);

        // اعتبار رزرو نشده است.
        $this->assertSame(0, app(CreditService::class)->snapshot($dealer->id())->reserved->rials);
    }

    #[Test]
    public function the_price_trace_is_frozen_onto_the_order_line(): void
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $this->actingAs($this->dealerUser($dealer))
            ->withHeader('Idempotency-Key', 'order-003')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ])->assertCreated();

        $line = \Modules\Ordering\Infrastructure\Eloquent\OrderLineModel::query()->firstOrFail();

        // شش ماه بعد که قواعد عوض شده‌اند، «چرا این قیمت؟» هنوز جواب دارد.
        $this->assertCount(3, $line->price_trace);
        $this->assertSame('tier-gold', $line->price_trace[0]['code']);
        $this->assertSame(1_400_000, $line->price_trace[0]['before']);
        $this->assertSame(1_199_128, $line->price_trace[2]['after']);
    }

    #[Test]
    public function an_order_beyond_a_blocking_quota_is_refused_and_nothing_is_written(): void
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        app(QuotaAllocations::class)->allocate(
            $dealer->id(),
            $product->productId(),
            QuotaPeriod::Monthly->keyFor(new \DateTimeImmutable),
            quantity: 5,
            behaviour: 'block',
        );

        $this->actingAs($this->dealerUser($dealer))
            ->withHeader('Idempotency-Key', 'order-004')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ])
            ->assertStatus(500);

        // تراکنش برگشته: نه سفارشی، نه رزروی.
        $this->assertDatabaseCount('orders', 0);
        $this->assertSame(0, app(CreditService::class)->snapshot($dealer->id())->reserved->rials);
    }

    #[Test]
    public function cancelling_an_order_returns_the_reserved_credit(): void
    {
        $dealer = $this->dealerWithCredit(limitRials: 250_000_000, tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $user = $this->dealerUser($dealer);

        $orderId = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'order-005')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ])->json('data.order_id');

        $order = \Modules\Ordering\Infrastructure\Eloquent\Order::query()->withoutDealerScope()->findOrFail($orderId);

        $this->actingAs($user)
            ->postJson("/api/v1/portal/orders/{$order->number}/cancel", [
                'reason' => 'نماینده درخواست لغو داد چون کالای جایگزین سفارش می‌دهد.',
            ])
            ->assertNoContent();

        $snapshot = app(CreditService::class)->snapshot($dealer->id());

        $this->assertSame(0, $snapshot->reserved->rials);
        $this->assertSame(250_000_000, $snapshot->free->rials);
    }

    #[Test]
    public function cancelling_without_a_real_reason_is_rejected(): void
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();
        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $user = $this->dealerUser($dealer);

        $orderId = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'order-006')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 1]],
                'payment_term' => 'cash',
            ])->json('data.order_id');

        $order = \Modules\Ordering\Infrastructure\Eloquent\Order::query()->withoutDealerScope()->findOrFail($orderId);

        $this->actingAs($user)
            ->postJson("/api/v1/portal/orders/{$order->number}/cancel", ['reason' => 'نشد'])
            ->assertStatus(422);
    }

    #[Test]
    public function placing_an_order_publishes_one_event(): void
    {
        Event::fake([OrderPlaced::class]);

        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();
        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        $this->actingAs($this->dealerUser($dealer))
            ->withHeader('Idempotency-Key', 'order-007')
            ->postJson('/api/v1/portal/orders', [
                'lines' => [['product_id' => $product->id, 'quantity' => 1]],
                'payment_term' => 'cash',
            ])->assertCreated();

        Event::assertDispatchedTimes(OrderPlaced::class, 1);
    }
}
