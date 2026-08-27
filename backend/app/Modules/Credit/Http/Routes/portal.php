<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Credit\Http\Controllers\PortalCreditController;

Route::get('credit', [PortalCreditController::class, 'show'])->name('credit.show');
Route::get('credit/statement', [PortalCreditController::class, 'statement'])->name('credit.statement');
