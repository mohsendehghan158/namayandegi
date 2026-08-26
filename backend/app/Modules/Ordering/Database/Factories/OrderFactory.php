<?php

declare(strict_types=1);

namespace Modules\Ordering\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use LogicException;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Infrastructure\Eloquent\Order;
use Modules\Shared\Domain\PaymentTerm;

/** @extends Factory<Order> */
final class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = $this->faker->numberBetween(5_000_000, 90_000_000);

        return [
            // نمایندگی باید صریح داده شود: این ماژول مدل DealerNetwork را
            // نمی‌شناسد و نباید بشناسد.
            'dealer_id' => fn () => throw new LogicException(
                'برای ساختن سفارش، forDealer() را صدا بزنید.'
            ),
            'number' => 'SO-'.$this->faker->unique()->numberBetween(100000, 999999),
            'status' => OrderStatus::FinanceReview->value,
            'payment_term' => PaymentTerm::Cash->value,
            'subtotal_rials' => $subtotal,
            'discount_rials' => 0,
            'total_rials' => $subtotal,
            'placed_at' => now(),
        ];
    }

    public function forDealer(int $dealerId): self
    {
        return $this->state(fn () => ['dealer_id' => $dealerId]);
    }
}
