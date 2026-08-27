<?php

declare(strict_types=1);

namespace Modules\Quoting\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use LogicException;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Quoting\Infrastructure\Eloquent\QuoteModel;

/** @extends Factory<QuoteModel> */
final class QuoteFactory extends Factory
{
    protected $model = QuoteModel::class;

    public function definition(): array
    {
        return [
            'dealer_id' => fn () => throw new LogicException('برای ساختن استعلام، forDealer() را صدا بزنید.'),
            'number' => 'RFQ-'.$this->faker->unique()->numberBetween(100000, 999999),
            'status' => QuoteStatus::Requested->value,
            'payment_term' => 'cash',
            'total_rials' => 0,
            'expires_at' => now()->addWeek(),
        ];
    }

    public function forDealer(int $dealerId): self
    {
        return $this->state(fn () => ['dealer_id' => $dealerId]);
    }

    public function priced(int $total): self
    {
        return $this->state(fn () => ['status' => QuoteStatus::Priced->value, 'total_rials' => $total]);
    }
}
