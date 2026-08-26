<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Credit\Http\Controllers\AdminCreditController;

Route::get('dealers/{dealer}/credit', [AdminCreditController::class, 'show'])->name('credit.show');
Route::post('dealers/{dealer}/credit/release-block', [AdminCreditController::class, 'releaseBlock'])->name('credit.release');
Route::put('dealers/{dealer}/credit/limit', [AdminCreditController::class, 'setLimit'])->name('credit.limit');
