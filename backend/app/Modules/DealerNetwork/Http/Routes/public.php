<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\DealerNetwork\Http\Controllers\AuthController;

Route::post('login', [AuthController::class, 'login'])
    ->middleware(['web', 'throttle:6,1'])
    ->name('login');

Route::middleware(['web', 'auth:sanctum'])->group(function (): void {
    Route::post('logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('me', [AuthController::class, 'me'])->name('me');
});
