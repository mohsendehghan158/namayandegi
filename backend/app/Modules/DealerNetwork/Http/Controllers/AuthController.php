<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Modules\DealerNetwork\Http\Resources\AuthenticatedUserResource;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;

final class AuthController
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, (bool) $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => 'ایمیل یا گذرواژه درست نیست.',
            ]);
        }

        $request->session()->regenerate();

        return (new AuthenticatedUserResource($this->withDealer($request)))->response();
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return new JsonResponse(null, 204);
    }

    public function me(Request $request): AuthenticatedUserResource
    {
        return new AuthenticatedUserResource($this->withDealer($request));
    }

    /**
     * نمایندگی کاربر بارگذاری می‌شود چون پرتال از همان لحظهٔ ورود لازمش
     * دارد: نام روی هدر و سطح روی قیمت‌های کاتالوگ. بدون این، فیلد
     * `dealer` در پاسخ اصلاً ظاهر نمی‌شود و کلاینت فکر می‌کند کاربر به
     * هیچ نمایندگی وصل نیست.
     */
    private function withDealer(Request $request): User
    {
        $user = $request->user();

        return $user->dealer_id === null ? $user : $user->load('dealer');
    }
}
