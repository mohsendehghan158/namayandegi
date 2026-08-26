<?php

declare(strict_types=1);

namespace Modules\Catalog\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Catalog\Infrastructure\Eloquent\Product;

/** @extends Factory<Product> */
final class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'sku' => 'SKU-'.$this->faker->unique()->numberBetween(10000, 99999),
            'name' => 'کالای '.$this->faker->unique()->word(),
            'group_code' => 'general',
            'unit' => 'عدد',
            'tax_code' => (string) $this->faker->numberBetween(1000000000000, 9999999999999),
            'active' => true,
        ];
    }

    public function inGroup(string $group): self
    {
        return $this->state(fn () => ['group_code' => $group]);
    }
}
