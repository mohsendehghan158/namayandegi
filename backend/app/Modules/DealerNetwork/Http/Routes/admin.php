<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\DealerNetwork\Http\Controllers\DealerController;

Route::get('dealers', [DealerController::class, 'index'])->name('dealers.index');
Route::get('dealers/{dealer}', [DealerController::class, 'show'])->name('dealers.show');
