<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Catalog\Http\Controllers\AdminProductController;

Route::get('products', [AdminProductController::class, 'index'])->name('products.index');
Route::post('products', [AdminProductController::class, 'store'])->name('products.store');
Route::get('products/{product}', [AdminProductController::class, 'show'])->name('products.show');
Route::put('products/{product}', [AdminProductController::class, 'update'])->name('products.update');
