<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Modules\DealerNetwork\Contracts\Role;
use Modules\DealerNetwork\Database\Factories\UserFactory;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\UserId;

/**
 * کاربر سامانه — چه کارمند شرکت، چه کاربر یک نمایندگی.
 *
 * مالک این مدل DealerNetwork است. ماژول‌های دیگر به‌جای وارد کردن این کلاس،
 * از DealerContext و رویدادها استفاده می‌کنند.
 */
final class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    protected $guarded = [];

    protected $hidden = ['password', 'remember_token'];

    public function dealer(): BelongsTo
    {
        return $this->belongsTo(Dealer::class, 'dealer_id');
    }

    public function role(): Role
    {
        return Role::from($this->getAttribute('role'));
    }

    public function isStaff(): bool
    {
        return $this->role()->isStaff();
    }

    public function dealerId(): ?DealerId
    {
        $id = $this->getAttribute('dealer_id');

        return $id === null ? null : DealerId::from((int) $id);
    }

    public function userId(): UserId
    {
        return UserId::from((int) $this->id);
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    protected static function newFactory(): UserFactory
    {
        return UserFactory::new();
    }
}
