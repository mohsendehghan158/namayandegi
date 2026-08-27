<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;

/** @extends Factory<Dealer> */
final class DealerFactory extends Factory
{
    protected $model = Dealer::class;

    public function definition(): array
    {
        return [
            'code' => 'D-'.$this->faker->unique()->numberBetween(1000, 9999),
            'name' => 'نمایندگی '.$this->faker->unique()->city(),
            'legal_type' => 'legal',
            'tier' => 'silver',
            'status' => 'active',
            'province' => 'استان البرز',
            'sales_rep' => 'کارشناس ۱',
            'joined_at' => now()->subYears(2),
        ];
    }

    public function tier(string $tier): self
    {
        return $this->state(fn () => ['tier' => $tier]);
    }

    public function suspended(): self
    {
        return $this->state(fn () => ['status' => 'suspended']);
    }
}
