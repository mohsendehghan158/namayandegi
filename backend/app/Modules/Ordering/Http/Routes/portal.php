<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Ordering\Http\Controllers\PortalOrderController;

Route::get('orders', [PortalOrderController::class, 'index'])->name('orders.index');
Route::get('orders/{order}', [PortalOrderController::class, 'show'])->name('orders.show');

// ثبت سفارش تنها مسیری است که تکرارش پول خرج می‌کند؛ کلید یکتا اجباری است.
Route::post('orders', [PortalOrderController::class, 'store'])
    ->middleware('idempotency')
    ->name('orders.store');

Route::post('orders/{order}/cancel', [PortalOrderController::class, 'cancel'])->name('orders.cancel');
