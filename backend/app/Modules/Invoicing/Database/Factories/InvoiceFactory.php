<?php

declare(strict_types=1);

namespace Modules\Invoicing\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use LogicException;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceModel;

/** @extends Factory<InvoiceModel> */
final class InvoiceFactory extends Factory
{
    protected $model = InvoiceModel::class;

    public function definition(): array
    {
        $net = $this->faker->numberBetween(5_000_000, 90_000_000);
        $vat = (int) round($net * 0.1);

        return [
            // نمایندگی باید صریح داده شود: این ماژول مدل DealerNetwork را
            // نمی‌شناسد و نباید بشناسد.
            'dealer_id' => fn () => throw new LogicException(
                'برای ساختن فاکتور، forDealer() را صدا بزنید.'
            ),
            'number' => 'INV-'.$this->faker->unique()->numberBetween(100000, 999999),
            'uid' => strtoupper($this->faker->unique()->bothify('????####')),
            'net_rials' => $net,
            'vat_rials' => $vat,
            'gross_rials' => $net + $vat,
            'issued_at' => now(),
            'due_at' => now()->addDays(30),
        ];
    }

    public function forDealer(int $dealerId): self
    {
        return $this->state(fn () => ['dealer_id' => $dealerId]);
    }
}
