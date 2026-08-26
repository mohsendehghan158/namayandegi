<?php

declare(strict_types=1);

namespace Modules\Quoting\Application;

use Modules\Ordering\Contracts\OrderPlacement;
use Modules\Quoting\Application\Ports\Quotes;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Shared\Domain\QuoteId;
use Modules\Shared\Domain\UserId;

/**
 * استعلام پذیرفته‌شده به سفارش تبدیل می‌شود.
 *
 * از قرارداد منتشرشدهٔ Ordering رد می‌شود، پس همان کنترل اعتبار و سهمیه
 * و همان کلید یکتا را می‌گیرد — نه یک مسیر ثبت سفارش دوم.
 */
final class ConvertQuoteToOrder
{
    public function __construct(
        private readonly Quotes $quotes,
        private readonly OrderPlacement $orders,
    ) {}

    public function __invoke(QuoteId $quote, UserId $actor): int
    {
        $status = $this->quotes->statusOf($quote);

        if ($status !== QuoteStatus::Accepted) {
            throw new \DomainException('فقط استعلام پذیرفته‌شده به سفارش تبدیل می‌شود.');
        }

        $placed = $this->orders->place(
            dealer: $this->quotes->dealerOf($quote),
            lines: $this->quotes->orderLinesFor($quote),
            paymentTerm: 'cash',
            placedBy: $actor,
            note: "برگرفته از استعلام {$quote->value}",
        );

        $this->quotes->markConverted($quote, $placed);

        return $placed;
    }
}
