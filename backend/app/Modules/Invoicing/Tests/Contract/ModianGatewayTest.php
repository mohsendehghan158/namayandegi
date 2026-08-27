<?php

declare(strict_types=1);

namespace Modules\Invoicing\Tests\Contract;

use Modules\Invoicing\Application\Ports\TaxInvoiceGateway;
use Modules\Invoicing\Infrastructure\ModianGateway;
use PHPUnit\Framework\Attributes\Group;

/**
 * همان قرارداد، این بار روی سامانهٔ واقعی.
 *
 * در CI روزانه اجرا می‌شود، نه در هر push: به شبکه و گواهی امضا نیاز دارد.
 * تا وقتی MODIAN_CONTRACT_BASE_URL تنظیم نشده، رد می‌شود — نه اینکه
 * بی‌سروصدا سبز شود.
 */
#[Group('integration')]
final class ModianGatewayTest extends TaxInvoiceGatewayContract
{
    protected function setUp(): void
    {
        parent::setUp();

        if (getenv('MODIAN_CONTRACT_BASE_URL') === false) {
            $this->markTestSkipped('برای اجرای تست قرارداد واقعی، MODIAN_CONTRACT_BASE_URL را تنظیم کنید.');
        }
    }

    protected function gateway(): TaxInvoiceGateway
    {
        return new ModianGateway(
            baseUrl: (string) getenv('MODIAN_CONTRACT_BASE_URL'),
            memoryToken: (string) getenv('MODIAN_CONTRACT_TOKEN'),
            economicCode: (string) getenv('MODIAN_CONTRACT_ECONOMIC_CODE'),
        );
    }
}
