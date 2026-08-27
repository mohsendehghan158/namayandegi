<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Pricing\Http\Controllers\PriceSimulatorController;

Route::post('pricing/simulate', PriceSimulatorController::class)->name('pricing.simulate');
