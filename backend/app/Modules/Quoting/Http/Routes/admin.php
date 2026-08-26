<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Quoting\Http\Controllers\AdminQuoteController;

Route::get('quotes', [AdminQuoteController::class, 'index'])->name('quotes.index');
Route::get('quotes/{quote}', [AdminQuoteController::class, 'show'])->name('quotes.show');
Route::post('quotes/{quote}/price', [AdminQuoteController::class, 'price'])->name('quotes.price');
