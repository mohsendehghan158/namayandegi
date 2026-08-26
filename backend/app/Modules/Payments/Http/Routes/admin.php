<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Payments\Http\Controllers\AdminPaymentController;

Route::post('payments/preview', [AdminPaymentController::class, 'preview'])->name('payments.preview');
Route::post('payments', [AdminPaymentController::class, 'store'])->middleware('idempotency')->name('payments.store');
