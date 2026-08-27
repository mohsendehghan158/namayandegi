<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Rebate\Http\Controllers\PortalRebateController;

Route::get('rewards', [PortalRebateController::class, 'show'])->name('rewards.show');
