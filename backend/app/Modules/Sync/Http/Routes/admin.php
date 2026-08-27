<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Sync\Http\Controllers\AdminSyncController;

Route::get('sync/runs', [AdminSyncController::class, 'index'])->name('sync.runs');
Route::get('sync/runs/{run}/errors', [AdminSyncController::class, 'errors'])->name('sync.errors');
