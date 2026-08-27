<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Notification\Http\Controllers\PortalNotificationController;

Route::get('notifications', [PortalNotificationController::class, 'index'])->name('notifications.index');
Route::post('notifications/{notification}/read', [PortalNotificationController::class, 'markRead'])->name('notifications.read');
Route::get('notices', [PortalNotificationController::class, 'notices'])->name('notices.index');
