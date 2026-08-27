<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Ordering\Http\Controllers\AdminOrderController;

Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
Route::get('orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
Route::post('orders/{order}/transition', [AdminOrderController::class, 'transition'])->name('orders.transition');
Route::post('orders/{order}/deliver', [AdminOrderController::class, 'deliver'])->name('orders.deliver');
