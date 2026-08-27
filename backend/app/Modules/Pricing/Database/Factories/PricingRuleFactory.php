<?php

declare(strict_types=1);

namespace Modules\Pricing\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Pricing\Infrastructure\Eloquent\PricingRuleModel;

/** @extends Factory<PricingRuleModel> */
final class PricingRuleFactory extends Factory
{
    protected $model = PricingRuleModel::class;

    public function definition(): array
    {
        return [
            'code' => 'rule-'.$this->faker->unique()->numberBetween(1000, 9999),
            'label' => 'قاعدهٔ نمونه',
            'kind' => 'tier',
            'priority' => 100,
            'exclusive' => false,
            'active' => true,
            'percent' => 5.0,
            'requires_code' => false,
        ];
    }

    public function tier(string $tier, float $percent, int $priority = 20): self
    {
        return $this->state(fn () => [
            'kind' => 'tier',
            'dealer_tier' => $tier,
            'percent' => $percent,
            'priority' => $priority,
            'label' => "تخفیف سطح {$tier}",
        ]);
    }

    public function volume(int $minQuantity, float $percent, int $priority = 30): self
    {
        return $this->state(fn () => [
            'kind' => 'volume',
            'min_quantity' => $minQuantity,
            'percent' => $percent,
            'priority' => $priority,
            'label' => "پلکان {$minQuantity} تایی",
        ]);
    }

    public function cashDiscount(float $percent, int $priority = 50): self
    {
        return $this->state(fn () => [
            'kind' => 'payment_term',
            'payment_term' => 'cash',
            'percent' => $percent,
            'priority' => $priority,
            'label' => 'تخفیف نقدی',
        ]);
    }

    public function contractPrice(int $dealerId, int $rials, int $priority = 5): self
    {
        return $this->state(fn () => [
            'kind' => 'contract',
            'dealer_id' => $dealerId,
            'amount_rials' => $rials,
            'percent' => null,
            'exclusive' => true,
            'priority' => $priority,
            'label' => 'قیمت قراردادی',
        ]);
    }
}
