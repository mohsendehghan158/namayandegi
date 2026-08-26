<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Quoting\Http\Controllers\PortalQuoteController;

Route::get('quotes', [PortalQuoteController::class, 'index'])->name('quotes.index');
Route::post('quotes', [PortalQuoteController::class, 'store'])->middleware('idempotency')->name('quotes.store');
Route::get('quotes/{quote}', [PortalQuoteController::class, 'show'])->name('quotes.show');
Route::post('quotes/{quote}/respond', [PortalQuoteController::class, 'respond'])->name('quotes.respond');
Route::post('quotes/{quote}/convert', [PortalQuoteController::class, 'convert'])
    ->middleware('idempotency')
    ->name('quotes.convert');
