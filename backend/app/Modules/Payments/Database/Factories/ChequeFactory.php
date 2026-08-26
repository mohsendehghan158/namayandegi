<?php

declare(strict_types=1);

namespace Modules\Payments\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use LogicException;
use Modules\Payments\Domain\ChequeStatus;
use Modules\Payments\Infrastructure\Eloquent\ChequeModel;

/** @extends Factory<ChequeModel> */
final class ChequeFactory extends Factory
{
    protected $model = ChequeModel::class;

    public function definition(): array
    {
        return [
            'dealer_id' => fn () => throw new LogicException('برای ساختن چک، forDealer() را صدا بزنید.'),
            'sayad_id' => (string) $this->faker->unique()->numerify(str_repeat('#', 16)),
            'amount_rials' => $this->faker->numberBetween(5_000_000, 90_000_000),
            'due_at' => now()->addDays(45),
            'drawer_name' => 'صادرکنندهٔ آزمایشی',
            'bank_name' => 'بانک آزمایشی',
            'status' => ChequeStatus::Inquired->value,
            'blocked' => false,
            'inquired_at' => now(),
        ];
    }

    public function forDealer(int $dealerId): self
    {
        return $this->state(fn () => ['dealer_id' => $dealerId]);
    }
}
