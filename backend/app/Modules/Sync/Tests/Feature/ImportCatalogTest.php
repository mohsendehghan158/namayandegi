<?php

declare(strict_types=1);

namespace Modules\Sync\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Sync\Application\ImportCatalog;
use Modules\Sync\Application\Ports\ErpGateway;
use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Infrastructure\FakeErpGateway;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

final class ImportCatalogTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function the_fake_gateway_is_enough_to_build_the_whole_catalog(): void
    {
        $outcome = app(ImportCatalog::class)();

        $this->assertSame(3, $outcome->imported);
        $this->assertSame(0, $outcome->failed);
        $this->assertDatabaseCount('products', 3);
        $this->assertDatabaseHas('products', ['sku' => 'SKU-1001', 'erp_ref' => 'ERP-1001']);
        $this->assertDatabaseHas('sync_runs', ['status' => 'succeeded', 'imported_count' => 3]);
    }

    #[Test]
    public function a_row_without_a_tax_code_is_reported_and_the_rest_still_import(): void
    {
        // همیشه چند ردیف بدون شناسهٔ کالا در حسابداری هست؛ کل اجرا نباید
        // به‌خاطرشان بایستد، ولی هیچ‌کدام هم نباید بی‌سروصدا رد شوند.
        $this->app->instance(ErpGateway::class, new FakeErpGateway([
            new ErpProduct('ERP-1', 'SKU-OK', 'کالای سالم', 'general', 'عدد', '2710000000001', true),
            new ErpProduct('ERP-2', 'SKU-BAD', 'کالای بی‌شناسه', 'general', 'عدد', '', true),
            new ErpProduct('ERP-3', 'SKU-OK2', 'کالای سالم دوم', 'general', 'عدد', '2710000000003', true),
        ]));

        $outcome = app(ImportCatalog::class)();

        $this->assertSame(2, $outcome->imported);
        $this->assertSame(1, $outcome->failed);
        $this->assertDatabaseMissing('products', ['sku' => 'SKU-BAD']);
        $this->assertDatabaseHas('sync_runs', ['status' => 'partial']);
        $this->assertDatabaseHas('sync_errors', ['reference' => 'SKU-BAD']);
    }

    #[Test]
    public function re_running_the_import_updates_instead_of_duplicating(): void
    {
        app(ImportCatalog::class)();
        app(ImportCatalog::class)();

        $this->assertDatabaseCount('products', 3);
    }
}
