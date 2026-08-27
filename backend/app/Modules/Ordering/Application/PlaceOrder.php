<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Modules\Catalog\Contracts\ProductDirectory;
use Modules\Credit\Contracts\CreditService;
use Modules\DealerNetwork\Contracts\DealerDirectory;
use Modules\Ordering\Application\Ports\Orders;
use Modules\Ordering\Domain\OrderDraft;
use Modules\Ordering\Domain\OrderLine;
use Modules\Ordering\Domain\OrderStatus;
use Modules\Ordering\Events\OrderPlaced;
use Modules\Pricing\Contracts\PriceRequest;
use Modules\Pricing\Contracts\PriceService;
use Modules\Quota\Contracts\QuotaService;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\ProductId;
use Modules\Shared\Domain\UserId;

/**
 * ثبت سفارش: قیمت، نوشتن، سهمیه، اعتبار.
 *
 * ترتیب عمدی است. سفارش اول نوشته می‌شود تا سهمیه و اعتبار شناسهٔ واقعی
 * سفارش را در دفترهایشان ثبت کنند؛ همه داخل یک تراکنش‌اند، پس اگر اعتبار
 * بترکد هیچ ردیف نیم‌کاره‌ای نمی‌ماند.
 *
 * سفارشی که اعتبارش رد شود همچنان ثبت می‌شود — با وضعیت «بررسی اعتبار» —
 * چون کارتابل کارشناس دقیقاً همین سفارش‌ها را می‌خواهد؛ چیزی که ثبت نشود
 * پیگیری هم نمی‌شود.
 */
final class PlaceOrder
{
    public function __construct(
        private readonly PriceService $prices,
        private readonly QuotaService $quotas,
        private readonly CreditService $credit,
        private readonly Orders $orders,
        private readonly TransitionOrder $transition,
        private readonly ProductDirectory $products,
        private readonly DealerDirectory $dealers,
    ) {}

    /** @param list<array{product_id:int,quantity:int}> $requestedLines */
    public function __invoke(
        DealerId $dealer,
        array $requestedLines,
        PaymentTerm $paymentTerm,
        UserId $placedBy,
        ?string $note = null,
    ): PlacedOrder {
        $draft = new OrderDraft(
            $dealer,
            $this->priceLines($dealer, $this->dealers->tierFor($dealer), $requestedLines, $paymentTerm),
        );

        return DB::transaction(function () use ($dealer, $draft, $paymentTerm, $placedBy, $note): PlacedOrder {
            $order = $this->orders->persist(
                draft: $draft,
                status: OrderStatus::Draft,
                paymentTerm: $paymentTerm,
                placedBy: $placedBy,
                blockReason: null,
                note: $note,
            );

            $needsQuotaApproval = [];

            foreach ($draft->lines as $line) {
                $verdict = $this->quotas->consume($dealer, $line->product, $line->quantity, $order);

                if (! $verdict->allowed) {
                    throw new QuotaExceeded($line->sku, $verdict->remaining ?? 0, $verdict->shortfall);
                }

                if ($verdict->requiresApproval) {
                    $needsQuotaApproval[] = $line->sku;
                }
            }

            $outcome = $this->credit->reserve($dealer, $draft->total(), $order);

            ($this->transition)($order, OrderStatus::CreditReview, $placedBy, null);

            if (! $outcome->isBlocked()) {
                ($this->transition)($order, OrderStatus::FinanceReview, $placedBy, null);
            } else {
                $this->orders->recordCreditBlock($order, $outcome->reasonCode ?? 'unknown');
            }

            $status = $outcome->isBlocked() ? OrderStatus::CreditReview : OrderStatus::FinanceReview;

            Event::dispatch(new OrderPlaced($order, $dealer, $draft->total(), $outcome->isBlocked()));

            return new PlacedOrder(
                order: $order,
                status: $status,
                total: $draft->total(),
                creditBlocked: $outcome->isBlocked(),
                creditBlockLabel: $outcome->reasonLabel,
                shortfall: $outcome->shortfall,
                quotaApprovalNeeded: $needsQuotaApproval,
            );
        });
    }

    /**
     * @param  list<array{product_id:int,quantity:int}>  $requestedLines
     * @return list<OrderLine>
     */
    private function priceLines(DealerId $dealer, string $tier, array $requestedLines, PaymentTerm $term): array
    {
        $lines = [];

        foreach ($requestedLines as $requested) {
            $product = $this->products->byId(ProductId::from($requested['product_id']));

            $quoted = $this->prices->quote(new PriceRequest(
                dealer: $dealer,
                dealerTier: $tier,
                product: $product->id,
                productGroup: $product->group,
                quantity: $requested['quantity'],
                paymentTerm: $term->value,
            ));

            $lines[] = new OrderLine(
                product: $product->id,
                sku: $product->sku,
                name: $product->name,
                quantity: $requested['quantity'],
                listUnitPrice: $quoted->listUnitPrice,
                unitPrice: $quoted->finalUnitPrice,
                priceTrace: $quoted->trace,
            );
        }

        return $lines;
    }
}
