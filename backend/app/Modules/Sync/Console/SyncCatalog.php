<?php

declare(strict_types=1);

namespace Modules\Sync\Console;

use Illuminate\Console\Command;
use Modules\Sync\Application\ImportCatalog;

final class SyncCatalog extends Command
{
    protected $signature = 'sync:catalog {--since= : فقط تغییرات پس از این تاریخ}';

    protected $description = 'خواندن کالاها از حسابداری و به‌روزرسانی کاتالوگ';

    public function handle(ImportCatalog $import): int
    {
        $outcome = $import($this->option('since'));

        $this->info("اجرا #{$outcome->runId}: {$outcome->imported} کالا وارد شد، {$outcome->failed} ردیف خطا داشت.");

        return $outcome->failed === 0 ? self::SUCCESS : self::FAILURE;
    }
}
