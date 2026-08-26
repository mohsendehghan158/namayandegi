<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Audit\Http\Controllers\AdminAuditController;

Route::get('audit', [AdminAuditController::class, 'index'])->name('audit.index');
