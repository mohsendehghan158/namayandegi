<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

/*
 * مسیرهای هر ماژول را خودِ ماژول ثبت می‌کند (Http/Routes/{public,portal,admin}.php).
 * اینجا فقط چیزی می‌ماند که به هیچ ماژولی تعلق ندارد.
 */
Route::get('/v1/ping', fn () => ['ok' => true, 'version' => 'v1']);
