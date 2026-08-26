<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Modules\DealerNetwork\Contracts\Role;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;

/** @extends Factory<User> */
final class UserFactory extends Factory
{
    protected $model = User::class;

    protected static ?string $password = null;

    public function definition(): array
    {
        return [
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => Role::DealerBuyer->value,
            'dealer_id' => Dealer::factory(),
            'active' => true,
            'remember_token' => Str::random(10),
        ];
    }

    public function forDealer(Dealer|int $dealer, Role $role = Role::DealerBuyer): self
    {
        return $this->state(fn () => [
            'dealer_id' => $dealer instanceof Dealer ? $dealer->id : $dealer,
            'role' => $role->value,
        ]);
    }

    public function staff(Role $role = Role::Admin): self
    {
        return $this->state(fn () => ['dealer_id' => null, 'role' => $role->value]);
    }

    public function unverified(): self
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }
}
