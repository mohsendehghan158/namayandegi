<?php

declare(strict_types=1);

namespace Modules\Warranty;

use Modules\Shared\Support\ModuleServiceProvider;

/**
 * ماژول پشتیبان: Eloquent + Controller و بس. نه لایهٔ دامنه‌ای دارد و نه
 * Repository — چون منطقش «ذخیره کن و نشان بده» است.
 */
final class WarrantyServiceProvider extends ModuleServiceProvider {}
