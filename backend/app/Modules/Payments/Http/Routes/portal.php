<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Payments\Http\Controllers\PortalChequeController;

Route::get('cheques', [PortalChequeController::class, 'index'])->name('cheques.index');
Route::post('cheques', [PortalChequeController::class, 'store'])->middleware('idempotency')->name('cheques.store');
Route::get('cheques/{cheque}', [PortalChequeController::class, 'show'])->name('cheques.show');
