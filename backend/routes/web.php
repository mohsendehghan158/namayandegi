<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

// این بک‌اند فقط API است؛ رابط کاربری روی فرانت Next.js است.
Route::get('/', fn () => redirect('/up'));
