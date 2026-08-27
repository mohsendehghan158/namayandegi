<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Invoicing\Http\Controllers\AdminTaxQueueController;

Route::get('tax-invoices', [AdminTaxQueueController::class, 'index'])->name('tax.index');
Route::post('tax-invoices/{invoice}/retry', [AdminTaxQueueController::class, 'retry'])->name('tax.retry');
