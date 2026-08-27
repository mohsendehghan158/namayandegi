<?php

declare(strict_types=1);

namespace Modules\Pricing\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Pricing\Infrastructure\Eloquent\PriceListModel;

/** @extends Factory<PriceListModel> */
final class PriceListFactory extends Factory
{
    protected $model = PriceListModel::class;

    public function definition(): array
    {
        return [
            'code' => 'PL-'.$this->faker->unique()->numberBetween(100, 999),
            'name' => 'لیست قیمت پایه',
            'dealer_tier' => null,
            'active' => true,
            'effective_from' => now()->subMonth(),
            'effective_to' => null,
        ];
    }

    public function forTier(string $tier): self
    {
        return $this->state(fn () => ['dealer_tier' => $tier]);
    }
}
