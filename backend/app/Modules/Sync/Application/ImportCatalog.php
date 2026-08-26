<?php

declare(strict_types=1);

namespace Modules\Sync\Application;

use Modules\Sync\Application\Ports\CatalogWriter;
use Modules\Sync\Application\Ports\ErpGateway;
use Modules\Sync\Application\Ports\SyncJournal;
use Throwable;

/**
 * همگام‌سازی کاتالوگ از حسابداری.
 *
 * یک ردیف خراب کل اجرا را متوقف نمی‌کند؛ در گزارش خطا ثبت می‌شود و بقیه
 * ادامه می‌یابند. تجربه می‌گوید همیشه چند ردیف بدون شناسهٔ کالا هست.
 */
final class ImportCatalog
{
    public function __construct(
        private readonly ErpGateway $erp,
        private readonly CatalogWriter $catalog,
        private readonly SyncJournal $journal,
    ) {}

    public function __invoke(?string $changedSince = null): SyncOutcome
    {
        $run = $this->journal->start('catalog', $this->erp->name());

        $imported = 0;
        $failed = 0;

        foreach ($this->erp->products($changedSince) as $product) {
            try {
                if (trim($product->taxCode) === '') {
                    throw new \DomainException('شناسهٔ کالا/خدمت خالی است.');
                }

                $this->catalog->upsert($product);
                $imported++;
            } catch (Throwable $e) {
                $failed++;
                $this->journal->recordError($run, $product->sku, $e->getMessage());
            }
        }

        $this->journal->finish($run, $imported, $failed);

        return new SyncOutcome($run, $imported, $failed);
    }
}
