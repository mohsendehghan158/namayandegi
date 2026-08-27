<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Warranty\Http\Controllers\PortalWarrantyController;

Route::get('warranty', [PortalWarrantyController::class, 'index'])->name('warranty.index');
Route::post('warranty', [PortalWarrantyController::class, 'register'])->middleware('idempotency')->name('warranty.register');
Route::post('warranty/repairs', [PortalWarrantyController::class, 'requestRepair'])
    ->middleware('idempotency')
    ->name('warranty.repair');
