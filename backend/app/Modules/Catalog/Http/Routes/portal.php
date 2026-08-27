<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Catalog\Http\Controllers\PortalCatalogController;

Route::get('catalog', [PortalCatalogController::class, 'index'])->name('catalog.index');
Route::get('catalog/{product}', [PortalCatalogController::class, 'show'])->name('catalog.show');
