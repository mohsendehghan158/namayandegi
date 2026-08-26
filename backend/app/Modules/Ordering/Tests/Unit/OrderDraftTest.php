<?php

declare(strict_types=1);

namespace Modules\Ordering\Tests\Unit;

use DomainException;
use InvalidArgumentException;
use Modules\Ordering\Domain\OrderDraft;
use Modules\Ordering\Domain\OrderLine;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class OrderDraftTest extends TestCase
{
    #[Test]
    public function the_basket_total_equals_the_sum_of_its_lines(): void
    {
        $draft = new OrderDraft(DealerId::from(1), [
            $this->line(quantity: 3, list: 1_240_000, final: 1_178_000),
            $this->line(quantity: 7, list: 890_000, final: 845_500),
            $this->line(quantity: 1, list: 2_105_000, final: 2_105_000),
        ]);

        $this->assertSame(3 * 1_240_000 + 7 * 890_000 + 2_105_000, $draft->subtotal()->rials);
        $this->assertSame(3 * 1_178_000 + 7 * 845_500 + 2_105_000, $draft->total()->rials);
        $this->assertSame($draft->subtotal()->rials - $draft->total()->rials, $draft->discount()->rials);
    }

    #[Test]
    public function an_empty_basket_is_not_an_order(): void
    {
        $this->expectException(DomainException::class);

        new OrderDraft(DealerId::from(1), []);
    }

    #[Test]
    public function a_line_with_no_quantity_is_rejected_at_construction(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->line(quantity: 0, list: 1000, final: 900);
    }

    private function line(int $quantity, int $list, int $final): OrderLine
    {
        return new OrderLine(
            product: ProductId::from(7),
            sku: 'SKU-1',
            name: 'کالای نمونه',
            quantity: $quantity,
            listUnitPrice: Money::rials($list),
            unitPrice: Money::rials($final),
        );
    }
}
