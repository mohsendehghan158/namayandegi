<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;

/** @mixin User */
final class AuthenticatedUserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role()->value,
            'role_label' => $this->role()->label(),
            'is_staff' => $this->isStaff(),
            'dealer' => $this->whenLoaded('dealer', fn () => [
                'id' => $this->dealer->id,
                'code' => $this->dealer->code,
                'name' => $this->dealer->name,
                'tier' => $this->dealer->tier,
            ]),
        ];
    }
}
