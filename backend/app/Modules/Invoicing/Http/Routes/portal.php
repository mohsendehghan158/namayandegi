<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Invoicing\Http\Controllers\PortalInvoiceController;

Route::get('invoices', [PortalInvoiceController::class, 'index'])->name('invoices.index');
Route::get('invoices/{invoice}', [PortalInvoiceController::class, 'show'])->name('invoices.show');
