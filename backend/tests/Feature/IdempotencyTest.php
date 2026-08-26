<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Catalog\Infrastructure\Eloquent\Product;
use Modules\Credit\Contracts\CreditService;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\Concerns\SeedsPricing;
use Tests\TestCase;

/**
 * نماینده روی «ثبت سفارش» می‌زند، شبکه قطع می‌شود، دوباره می‌زند.
 * بدون این لایه دو سفارش ثبت شده و دو بار اعتبار رزرو شده است.
 */
final class IdempotencyTest extends TestCase
{
    use RefreshDatabase, SeedsPricing;

    #[Test]
    public function replaying_the_same_key_returns_the_first_response_without_a_second_order(): void
    {
        [$user, $payload] = $this->scenario();

        $first = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'retry-me')
            ->postJson('/api/v1/portal/orders', $payload)
            ->assertCreated();

        $second = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'retry-me')
            ->postJson('/api/v1/portal/orders', $payload)
            ->assertCreated();

        $this->assertSame($first->json('data.order_id'), $second->json('data.order_id'));
        $this->assertSame('true', $second->headers->get('Idempotent-Replay'));

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('credit_ledger_entries', 1);
    }

    #[Test]
    public function a_different_key_really_places_a_second_order(): void
    {
        [$user, $payload] = $this->scenario();

        $this->actingAs($user)->withHeader('Idempotency-Key', 'first')
            ->postJson('/api/v1/portal/orders', $payload)->assertCreated();

        $this->actingAs($user)->withHeader('Idempotency-Key', 'second')
            ->postJson('/api/v1/portal/orders', $payload)->assertCreated();

        $this->assertDatabaseCount('orders', 2);
    }

    #[Test]
    public function reusing_a_key_with_a_different_body_is_refused(): void
    {
        [$user, $payload] = $this->scenario();

        $this->actingAs($user)->withHeader('Idempotency-Key', 'shared')
            ->postJson('/api/v1/portal/orders', $payload)->assertCreated();

        $payload['lines'][0]['quantity'] = 99;

        $this->actingAs($user)->withHeader('Idempotency-Key', 'shared')
            ->postJson('/api/v1/portal/orders', $payload)
            ->assertStatus(422)
            ->assertJsonPath('code', 'idempotency_key_reused');

        $this->assertDatabaseCount('orders', 1);
    }

    #[Test]
    public function placing_an_order_without_a_key_is_refused(): void
    {
        [$user, $payload] = $this->scenario();

        $this->actingAs($user)
            ->postJson('/api/v1/portal/orders', $payload)
            ->assertStatus(400)
            ->assertJsonPath('code', 'idempotency_key_required');
    }

    #[Test]
    public function two_dealers_may_use_the_same_key_without_colliding(): void
    {
        [$userA, $payload] = $this->scenario();
        $dealerB = $this->dealerWithCredit(tier: 'gold');
        $userB = $this->dealerUser($dealerB);

        $this->actingAs($userA)->withHeader('Idempotency-Key', 'same')
            ->postJson('/api/v1/portal/orders', $payload)->assertCreated();

        $this->actingAs($userB)->withHeader('Idempotency-Key', 'same')
            ->postJson('/api/v1/portal/orders', $payload)->assertCreated();

        $this->assertDatabaseCount('orders', 2);
        $this->assertSame(
            0,
            app(CreditService::class)->snapshot($dealerB->id())->free->rials
                <=> app(CreditService::class)->snapshot($dealerB->id())->free->rials,
        );
    }

    /** @return array{0: User, 1: array<string, mixed>} */
    private function scenario(): array
    {
        $dealer = $this->dealerWithCredit(tier: 'gold');
        $product = Product::factory()->create();

        $this->seedPrice($product, 1_400_000);
        $this->seedStandardRules();

        return [
            $this->dealerUser($dealer),
            [
                'lines' => [['product_id' => $product->id, 'quantity' => 10]],
                'payment_term' => 'cash',
            ],
        ];
    }
}
